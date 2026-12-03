"""Canonical Web App Realtime Gateway & WebSocket Router (RT-02 / RT-FIX1).

Governed by owner-governed-codex, locked-focus-engineering.
Enforces:
1. Account Authority: Strict authentication via require_account. No guest_user fallback.
2. Token Security: Fail-closed on missing REALTIME_STREAM_SECRET. Binds session_id, owner_id, device_id, expires_at, nonce.
3. Owner Isolation: Every REST route and WebSocket verifies session ownership (FOREIGN_OWNER_BLOCKED).
4. Full route family:
   - POST /api/v1/live-translate/sessions
   - GET  /api/v1/live-translate/sessions/{session_id}
   - POST /api/v1/live-translate/sessions/{session_id}/stop
   - GET  /api/v1/live-translate/sessions/{session_id}/export
   - WS   /api/v1/live-translate/sessions/{session_id}/stream
5. Monotonic sequence handling, server ACK, and reconnect support.
"""

from __future__ import annotations

import asyncio
import base64
import enum
import hashlib
import hmac
import io
import json
import logging
import math
import os
import struct
import time
import uuid
import wave
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional, Set, Tuple

try:
    from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, WebSocket, WebSocketDisconnect, status
    from pydantic import BaseModel, Field
except ImportError:
    class Response:
        def __init__(self, content=b"", media_type="", headers=None, status_code=200):
            self.content = content
            self.media_type = media_type
            self.headers = headers or {}
            self.status_code = status_code
    class BaseModel:
        def __init__(self, **kwargs):
            for k, v in kwargs.items():
                setattr(self, k, v)
    def Field(default=None, **kwargs):
        return default
    class APIRouter:
        def __init__(self, *args, **kwargs):
            self.prefix = kwargs.get("prefix", "")
            self.tags = kwargs.get("tags", [])
            self.routes = []
        def post(self, path, *args, **kwargs):
            def decorator(f):
                self.routes.append(("POST", self.prefix + path, f))
                return f
            return decorator
        def get(self, path, *args, **kwargs):
            def decorator(f):
                self.routes.append(("GET", self.prefix + path, f))
                return f
            return decorator
        def websocket(self, path, *args, **kwargs):
            def decorator(f):
                self.routes.append(("WS", self.prefix + path, f))
                return f
            return decorator
    class HTTPException(Exception):
        def __init__(self, status_code: int, detail: str = ""):
            super().__init__(f"{status_code}: {detail}")
            self.status_code = status_code
            self.detail = detail
    class WebSocketDisconnect(Exception):
        pass
    class Request: pass
    class WebSocket: pass
    def Query(default=None, **kwargs):
        return default
    def Depends(dependency=None):
        return dependency
    class _Status:
        HTTP_400_BAD_REQUEST = 400
        HTTP_401_UNAUTHORIZED = 401
        HTTP_402_PAYMENT_REQUIRED = 402
        HTTP_403_FORBIDDEN = 403
        HTTP_404_NOT_FOUND = 404
        HTTP_422_UNPROCESSABLE_ENTITY = 422
        HTTP_500_INTERNAL_SERVER_ERROR = 500
        HTTP_503_SERVICE_UNAVAILABLE = 503
    status = _Status()

try:
    from copyfast_auth import require_account
except Exception:
    def require_account(request: Request) -> dict:
        user_id = getattr(getattr(request, "state", None), "user_id", None)
        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Yêu cầu đăng nhập tài khoản TOAN AAS")
        return {"id": user_id, "account_id": user_id, "role": "user"}

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/live-translate", tags=["TOAN AAS Live Translate & Dub"])

# Product & Authority Invariants
# Owner Pricing Decision: Realtime translation billed at 2x SubDub rate (1.0 Xu/word or 2 Xu/block).
# Requires paid account with deposited balance (Xu > 0).
PRICING_STATE: str = "OWNER_APPROVED_2X_SUBDUB"
PRODUCTION_PAID_ADMISSION: str = "PAID_ACCOUNT_REQUIRED"
REALTIME_XU_PER_BLOCK: int = 2
REALTIME_XU_PER_WORD: float = 1.0
PROCESS_RESTART_DURABILITY: str = "NOT_SUPPORTED"
FALSE_ZERO_XU_SETTLEMENT: str = "REMOVED"
TOKEN_TTL_SECONDS: int = 300  # 5 minutes


class RealtimeSessionState(str, enum.Enum):
    CREATED = "created"
    ACTIVE = "active"
    PAUSED = "paused"
    ENDED = "ended"
    ERROR = "error"


class RealtimeTranslateMode(str, enum.Enum):
    CAPTION_ONLY = "CAPTION_ONLY"
    CAPTION_TRANSLATE = "CAPTION_TRANSLATE"
    LIVE_DUB = "LIVE_DUB"
    LIVE_DUB_BILINGUAL = "LIVE_DUB_BILINGUAL"


VALID_SESSION_TRANSITIONS: Dict[RealtimeSessionState, Set[RealtimeSessionState]] = {
    RealtimeSessionState.CREATED: {RealtimeSessionState.ACTIVE, RealtimeSessionState.ERROR, RealtimeSessionState.ENDED},
    RealtimeSessionState.ACTIVE: {RealtimeSessionState.PAUSED, RealtimeSessionState.ENDED, RealtimeSessionState.ERROR},
    RealtimeSessionState.PAUSED: {RealtimeSessionState.ACTIVE, RealtimeSessionState.ENDED, RealtimeSessionState.ERROR},
    RealtimeSessionState.ENDED: {RealtimeSessionState.ENDED},
    RealtimeSessionState.ERROR: {RealtimeSessionState.ERROR, RealtimeSessionState.ENDED},
}


@dataclass
class RealtimeSessionConfig:
    owner_id: str
    source_language: str = "auto"
    target_language: str = "vi"
    mode: RealtimeTranslateMode = RealtimeTranslateMode.LIVE_DUB_BILINGUAL
    voice_profile_id: Optional[str] = None
    gender_preference: Optional[str] = "male"
    client_device_id: Optional[str] = None
    metering_block_seconds: int = 60


@dataclass
class RealtimeTranscriptSegment:
    segment_id: str
    sequence: int
    start_ms: int
    end_ms: int
    source_text: str
    translated_text: str = ""
    is_final: bool = False
    speaker_id: Optional[str] = None
    tts_audio_base64: Optional[str] = None
    created_at_ms: int = field(default_factory=lambda: int(time.time() * 1000))


@dataclass
class SegmentClaimOutcome:
    segment_id: str
    sequence_start: int
    sequence_end: int
    status: str  # "success" | "permanent_rejection" | "transient_failure"
    events: List[Dict[str, Any]]
    ack_seq: int
    committed: bool
    status_code: int = 200
    error_code: Optional[str] = None
    error_message: Optional[str] = None

    def to_pruned(self) -> "SegmentClaimOutcome":
        """Returns a memory-efficient copy with heavy TTS audio payloads stripped."""
        pruned_events = []
        for ev in self.events:
            if ev.get("type") == "tts.audio":
                # Prune raw base64 payload to prevent unbounded RAM usage
                pruned = {k: v for k, v in ev.items() if k != "audio_b64"}
                pruned["audio_pruned"] = True
                pruned_events.append(pruned)
            else:
                pruned_events.append(dict(ev))
        return SegmentClaimOutcome(
            segment_id=self.segment_id,
            sequence_start=self.sequence_start,
            sequence_end=self.sequence_end,
            status=self.status,
            events=pruned_events,
            ack_seq=self.ack_seq,
            committed=self.committed,
            status_code=self.status_code,
            error_code=self.error_code,
            error_message=self.error_message,
        )


class RealtimeTranslateSession:
    """Core state machine and event coordinator for a live translate/dub session."""

    def __init__(self, session_id: str, config: RealtimeSessionConfig):
        self.session_id: str = session_id or str(uuid.uuid4())
        self.config: RealtimeSessionConfig = config
        self.state: RealtimeSessionState = RealtimeSessionState.CREATED
        self.created_at: float = time.time()
        self.started_at: Optional[float] = None
        self.ended_at: Optional[float] = None

        self.last_client_seq: int = 0
        self.last_processed_seq: int = 0
        self.last_ack_seq: int = 0
        self.received_seq_set: Set[int] = set()
        self.buffered_seq_set: Set[int] = set()
        self.processed_seq_set: Set[int] = set()
        self.rejected_seq_set: Set[int] = set()
        self.pending_retry_segments: Dict[int, Any] = {}

        self.total_audio_ms: int = 0
        self.last_metered_seconds: int = 0
        self.consumed_blocks: int = 0
        self.settled_blocks: int = 0
        self.settled_xu: int = 0

        self.segments: List[RealtimeTranscriptSegment] = []
        self.committed_segment_ids: Set[str] = set()
        self.range_commit_count: int = 0
        self.committed_range_keys: Set[str] = set()
        self.rejection_commit_count: int = 0
        self.committed_rejection_keys: Set[str] = set()
        self.error_message: Optional[str] = None

        self.current_socket_lease: int = 0
        self.active_websocket: Optional[Any] = None
        self.in_flight_segments: Set[str] = set()
        self.segment_claims: Dict[str, asyncio.Future] = {}
        self.inflight_claims_by_range: Dict[Tuple[int, int], Tuple[Any, asyncio.Future]] = {}
        self.inflight_claims_by_seq: Dict[int, Tuple[Any, asyncio.Future]] = {}
        self.completed_segment_results: Dict[str, Any] = {}

    def acquire_socket_lease(self, websocket: Any = None) -> int:
        """Acquires a new monotonic socket generation lease for this session.
        Supersedes any prior socket connection to prevent stale socket overlap.
        """
        self.current_socket_lease += 1
        self.active_websocket = websocket
        return self.current_socket_lease

    def is_socket_lease_active(self, lease_id: int) -> bool:
        """Returns True if the given lease_id is the active generation."""
        return lease_id > 0 and lease_id == self.current_socket_lease

    def start(self) -> None:
        if self.state == RealtimeSessionState.ACTIVE:
            return
        if self.state == RealtimeSessionState.PAUSED:
            self.resume()
            return
        self._transition_to(RealtimeSessionState.ACTIVE)
        if self.started_at is None:
            self.started_at = time.time()

    def pause(self) -> None:
        self._transition_to(RealtimeSessionState.PAUSED)

    def resume(self) -> None:
        self._transition_to(RealtimeSessionState.ACTIVE)

    def end(self) -> None:
        """Idempotently finalizes the session. Safe to call multiple times or after error."""
        if self.state == RealtimeSessionState.ENDED:
            return
        self._transition_to(RealtimeSessionState.ENDED)
        if self.ended_at is None:
            self.ended_at = time.time()

    def fail(self, error_message: str) -> None:
        """Idempotently marks session as ERROR. Safe to call multiple times."""
        if self.state in (RealtimeSessionState.ENDED, RealtimeSessionState.ERROR):
            if not self.error_message:
                self.error_message = error_message
            return
        self.error_message = error_message
        self._transition_to(RealtimeSessionState.ERROR)
        if self.ended_at is None:
            self.ended_at = time.time()

    def _transition_to(self, new_state: RealtimeSessionState) -> None:
        if new_state not in VALID_SESSION_TRANSITIONS.get(self.state, set()):
            raise ValueError(f"Invalid session state transition: {self.state} -> {new_state}")
        self.state = new_state

    def accept_audio_sequence(self, seq: int, duration_ms: int = 0) -> bool:
        """Enforces monotonic client sequence and deduplication.

        Strictly separates:
        1. RECEIVED/IN_FLIGHT: tracks sequences received/in-flight (retryable upon transient failure).
        2. BUFFERED: sequences stored in ingress buffer awaiting VAD segment boundary.
        3. PROCESSED/ACKED: sequences already successfully processed by Bot return False (duplicate_ignored).
        4. REJECTED: sequences permanently rejected by server authority return False.
        5. processed_seq_set / last_processed_seq / last_ack_seq ONLY advance after BOT_BRIDGE_SUCCESS.
        """
        if self.state not in (RealtimeSessionState.ACTIVE, RealtimeSessionState.CREATED):
            return False
        if seq <= 0:
            return False
        if seq in self.processed_seq_set or seq in self.rejected_seq_set or seq <= self.last_processed_seq:
            return False

        if seq not in self.received_seq_set:
            self.received_seq_set.add(seq)
            self.total_audio_ms += max(0, duration_ms)
        self.last_client_seq = max(self.last_client_seq, seq)
        return True

    def mark_sequence_buffered(self, seq: int) -> None:
        """Tracks sequences buffered in ingress awaiting segment boundary.
        DOES NOT advance last_processed_seq, last_ack_seq, or processed_seq_set.
        """
        self.buffered_seq_set.add(seq)

    def add_pending_retry_segment(self, segment: Any) -> None:
        """Stores a speech segment across its entire covered sequence range [sequence_start..sequence_end]
        so that replay of any sequence inside that range reuses the stored segment without re-ingesting PCM.
        """
        seq_start = getattr(segment, "sequence_start", 0)
        seq_end = getattr(segment, "sequence_end", 0)
        if seq_start > 0 and seq_end >= seq_start:
            for s in range(seq_start, seq_end + 1):
                self.pending_retry_segments[s] = segment
        else:
            seq = getattr(segment, "sequence", 0)
            if seq > 0:
                self.pending_retry_segments[seq] = segment

    def is_range_processed(self, seq_start: int, seq_end: int) -> bool:
        """Returns True if the given sequence range has already been fully processed."""
        if seq_end <= 0:
            return False
        if seq_end <= self.last_processed_seq:
            return True
        if seq_start > 0 and seq_end >= seq_start:
            return all(s in self.processed_seq_set for s in range(seq_start, seq_end + 1))
        return seq_end in self.processed_seq_set

    def mark_range_processed(self, seq_start: int, seq_end: int) -> int:
        """Closes the entire covered sequence range [seq_start..seq_end] upon BOT_BRIDGE_SUCCESS.
        Advances last_processed_seq and last_ack_seq cumulatively to seq_end.
        Enforces exactly-once range commit accounting.
        """
        range_key = f"{seq_start}..{seq_end}"
        if range_key not in self.committed_range_keys:
            self.committed_range_keys.add(range_key)
            self.range_commit_count += 1

        if seq_start > 0 and seq_end >= seq_start:
            for s in range(seq_start, seq_end + 1):
                self.processed_seq_set.add(s)
                self.buffered_seq_set.discard(s)
                self.pending_retry_segments.pop(s, None)
            self.last_processed_seq = max(self.last_processed_seq, seq_end)
        else:
            self.processed_seq_set.add(seq_end)
            self.buffered_seq_set.discard(seq_end)
            self.pending_retry_segments.pop(seq_end, None)
            self.last_processed_seq = max(self.last_processed_seq, seq_end)

        self.last_ack_seq = self.last_processed_seq
        return self.last_ack_seq

    def mark_range_rejected(self, seq_start: int, seq_end: int) -> None:
        """Marks the entire covered sequence range [seq_start..seq_end] rejected by server authority.
        Prevents any sequence in the range from being re-ingested or processed.
        Enforces exactly-once rejection commit accounting.
        """
        range_key = f"rej:{seq_start}..{seq_end}"
        if range_key not in self.committed_rejection_keys:
            self.committed_rejection_keys.add(range_key)
            self.rejection_commit_count += 1

        if seq_start > 0 and seq_end >= seq_start:
            for s in range(seq_start, seq_end + 1):
                self.rejected_seq_set.add(s)
                self.buffered_seq_set.discard(s)
                self.pending_retry_segments.pop(s, None)
        else:
            self.rejected_seq_set.add(seq_end)
            self.buffered_seq_set.discard(seq_end)
            self.pending_retry_segments.pop(seq_end, None)

    def mark_sequence_processed(self, seq: int) -> int:
        """Advances processed/acked state strictly upon BOT_BRIDGE_SUCCESS."""
        return self.mark_range_processed(seq, seq)

    def mark_sequence_rejected(self, seq: int) -> None:
        """Records permanent rejection without marking as Bot success."""
        self.mark_range_rejected(seq, seq)

    def is_sequence_processed(self, seq: int) -> bool:
        return seq in self.processed_seq_set or (seq <= self.last_processed_seq and seq > 0)

    def is_sequence_buffered(self, seq: int) -> bool:
        return seq in self.buffered_seq_set and seq not in self.processed_seq_set

    def is_sequence_in_flight(self, seq: int) -> bool:
        return seq in self.received_seq_set and seq not in self.processed_seq_set and seq not in self.rejected_seq_set

    def clear_partial_buffered(self) -> int:
        """Clears partial un-emitted buffered sequence tracking upon reconnect or buffer clear."""
        count = len(self.buffered_seq_set)
        self.buffered_seq_set.clear()
        return count

    def handle_reconnect(self, client_last_ack_seq: int, ingress: Optional[Any] = None) -> Dict[str, Any]:
        """Handles client reconnect handshake and reconciles buffered sequence ownership.
        Clears uncommitted partial buffered sequences (and partial ingress audio if provided)
        so that when the client replays unacknowledged frames, they are cleanly re-ingested
        into the ingress buffer without silent audio loss.
        """
        cleared_buffered_count = self.clear_partial_buffered()
        if ingress is not None and hasattr(ingress, "clear_partial"):
            ingress.clear_partial()
        return {
            "reconnected": True,
            "session_id": self.session_id,
            "server_last_ack_seq": self.last_processed_seq,
            "client_last_ack_seq": client_last_ack_seq,
            "cleared_buffered_count": cleared_buffered_count,
            "state": self.state.value,
        }

    def compute_pending_metering_blocks(self) -> int:
        total_seconds = self.total_audio_ms // 1000
        block_sec = max(1, self.config.metering_block_seconds)
        current_blocks = total_seconds // block_sec
        new_blocks = current_blocks - self.consumed_blocks
        if new_blocks > 0:
            self.consumed_blocks = current_blocks
            self.last_metered_seconds = current_blocks * block_sec
            return new_blocks
        return 0

    def settle_blocks(self, block_count: int, xu_per_block: int = 0) -> Dict[str, Any]:
        """Settles accrued blocks exactly once and returns settlement truth.

        Disallows zero-xu settlement under OWNER_DECISION_REQUIRED (FALSE_ZERO_XU_SETTLEMENT=REMOVED).
        """
        if block_count <= 0:
            return {
                "settled": False,
                "settled_blocks": self.settled_blocks,
                "xu_consumed": self.settled_xu,
            }
        if xu_per_block == 0:
            return {
                "settled": False,
                "blocks_pending": block_count,
                "pricing_state": PRICING_STATE,
                "xu_charged": 0,
                "total_xu_consumed": self.settled_xu,
                "reason": f"PRICING_STATE={PRICING_STATE}; zero xu settlement disallowed",
            }
        self.settled_blocks += block_count
        charge = block_count * max(0, xu_per_block)
        self.settled_xu += charge
        return {
            "settled": True,
            "blocks_settled": block_count,
            "total_settled_blocks": self.settled_blocks,
            "total_settled_seconds": self.settled_blocks * self.config.metering_block_seconds,
            "xu_charged": charge,
            "total_xu_consumed": self.settled_xu,
        }

    def get_telemetry_usage(self) -> Dict[str, Any]:
        """Returns telemetry usage update without claiming canonical Xu settlement."""
        total_seconds = self.total_audio_ms // 1000
        block_sec = max(1, self.config.metering_block_seconds)
        current_blocks = total_seconds // block_sec
        return {
            "type": "usage.updated",
            "audio_ms": self.total_audio_ms,
            "total_seconds": total_seconds,
            "pending_blocks": current_blocks - self.settled_blocks,
            "settled": False,
            "pricing_state": PRICING_STATE,
        }

    def add_segment(self, segment: RealtimeTranscriptSegment) -> bool:
        """Atomically appends transcript segment if not already present.
        Enforces exactly-once segment addition across concurrent coroutines.
        Returns True if newly added, False if duplicate ignored.
        """
        if segment.segment_id:
            if segment.segment_id in self.committed_segment_ids or any(
                s.segment_id == segment.segment_id for s in self.segments
            ):
                return False
            self.committed_segment_ids.add(segment.segment_id)
        self.segments.append(segment)
        return True

    def commit_segment_success(
        self,
        speech_seg: Any,
        events: List[Dict[str, Any]],
    ) -> Tuple[bool, int, Optional[RealtimeTranscriptSegment]]:
        """Atomically commits a successful Bot bridge outcome to session state.
        Guarantees exactly-once transcript segment creation and range processing.
        Returns (is_new_range, ack_seq, transcript_seg).
        """
        range_key = f"{speech_seg.sequence_start}..{speech_seg.sequence_end}"
        is_new_range = range_key not in self.committed_range_keys

        stt_text = ""
        trans_text = ""
        tts_b64 = None
        for ev in events:
            ev_type = ev.get("type")
            if ev_type == "stt.final":
                stt_text = ev.get("source_text", "")
            elif ev_type == "translation.final":
                trans_text = ev.get("translated_text", "")
            elif ev_type == "tts.audio":
                tts_b64 = ev.get("audio_b64")

        transcript_seg = None
        if stt_text:
            transcript_seg = RealtimeTranscriptSegment(
                segment_id=speech_seg.segment_id,
                sequence=speech_seg.sequence_end,
                start_ms=speech_seg.start_ms,
                end_ms=speech_seg.end_ms,
                source_text=stt_text,
                translated_text=trans_text,
                is_final=True,
                tts_audio_base64=tts_b64,
            )
            self.add_segment(transcript_seg)

        ack_seq = self.mark_range_processed(speech_seg.sequence_start, speech_seg.sequence_end)
        return is_new_range, ack_seq, transcript_seg

    def commit_segment_permanent_rejection(
        self,
        speech_seg: Any,
    ) -> bool:
        """Atomically commits a permanent rejection outcome to session state exactly once.
        Returns True if newly recorded, False if already committed.
        """
        range_key = f"rej:{speech_seg.sequence_start}..{speech_seg.sequence_end}"
        if range_key in self.committed_rejection_keys:
            return False
        self.mark_range_rejected(speech_seg.sequence_start, speech_seg.sequence_end)
        return True

    def record_completed_segment(self, segment_id: str, outcome: SegmentClaimOutcome) -> None:
        """Stores completed segment outcome in bounded FIFO cache without unbounded audio memory."""
        self.completed_segment_results[segment_id] = outcome.to_pruned()
        while len(self.completed_segment_results) > 16:
            oldest_k = next(iter(self.completed_segment_results))
            self.completed_segment_results.pop(oldest_k, None)

    def register_inflight_claim(self, speech_seg: Any, claim_future: asyncio.Future) -> None:
        """Registers an active in-flight segment claim mapped by segment_id, sequence range,
        and all covered individual sequence numbers.
        Enables incoming reconnecting sockets to join the in-flight claim without re-ingesting PCM.
        """
        self.segment_claims[speech_seg.segment_id] = claim_future
        self.inflight_claims_by_range[(speech_seg.sequence_start, speech_seg.sequence_end)] = (speech_seg, claim_future)
        if speech_seg.sequence_start > 0 and speech_seg.sequence_end >= speech_seg.sequence_start:
            for s in range(speech_seg.sequence_start, speech_seg.sequence_end + 1):
                self.inflight_claims_by_seq[s] = (speech_seg, claim_future)
                self.buffered_seq_set.discard(s)
        else:
            self.inflight_claims_by_seq[speech_seg.sequence_end] = (speech_seg, claim_future)
            self.buffered_seq_set.discard(speech_seg.sequence_end)

    def unregister_inflight_claim(self, speech_seg: Any) -> None:
        """Unregisters an in-flight segment claim upon completion or failure."""
        seg_id = getattr(speech_seg, "segment_id", str(speech_seg))
        self.segment_claims.pop(seg_id, None)
        seq_start = getattr(speech_seg, "sequence_start", 0)
        seq_end = getattr(speech_seg, "sequence_end", 0)
        self.inflight_claims_by_range.pop((seq_start, seq_end), None)
        if seq_start > 0 and seq_end >= seq_start:
            for s in range(seq_start, seq_end + 1):
                self.inflight_claims_by_seq.pop(s, None)
        elif seq_end > 0:
            self.inflight_claims_by_seq.pop(seq_end, None)

    def export_srt(self, requesting_owner_id: str) -> str:
        if str(requesting_owner_id).strip() != str(self.config.owner_id).strip():
            raise PermissionError("Forbidden: requesting owner does not match session owner")

        lines = []
        idx = 1
        for seg in self.segments:
            if not seg.is_final:
                continue
            text = seg.translated_text if seg.translated_text else seg.source_text
            if not text.strip():
                continue
            start_str = self._format_srt_time(seg.start_ms)
            end_str = self._format_srt_time(seg.end_ms)
            lines.append(f"{idx}\n{start_str} --> {end_str}\n{text}\n")
            idx += 1
        return "\n".join(lines)

    def export_vtt(self, requesting_owner_id: str) -> str:
        if str(requesting_owner_id).strip() != str(self.config.owner_id).strip():
            raise PermissionError("Forbidden: requesting owner does not match session owner")

        lines = ["WEBVTT", ""]
        for seg in self.segments:
            if not seg.is_final:
                continue
            text = seg.translated_text if seg.translated_text else seg.source_text
            if not text.strip():
                continue
            start_str = self._format_vtt_time(seg.start_ms)
            end_str = self._format_vtt_time(seg.end_ms)
            lines.append(f"{start_str} --> {end_str}\n{text}\n")
        return "\n".join(lines)

    @staticmethod
    def _format_srt_time(ms: int) -> str:
        s, msec = divmod(ms, 1000)
        m, s = divmod(s, 60)
        h, m = divmod(m, 60)
        return f"{h:02d}:{m:02d}:{s:02d},{msec:03d}"

    @staticmethod
    def _format_vtt_time(ms: int) -> str:
        s, msec = divmod(ms, 1000)
        m, s = divmod(s, 60)
        h, m = divmod(m, 60)
        return f"{h:02d}:{m:02d}:{s:02d}.{msec:03d}"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "session_id": self.session_id,
            "owner_id": self.config.owner_id,
            "state": self.state.value,
            "mode": self.config.mode.value,
            "source_language": self.config.source_language,
            "target_language": self.config.target_language,
            "voice_profile_id": self.config.voice_profile_id,
            "gender_preference": self.config.gender_preference,
            "total_audio_ms": self.total_audio_ms,
            "consumed_blocks": self.consumed_blocks,
            "settled_blocks": self.settled_blocks,
            "settled_xu": self.settled_xu,
            "last_processed_seq": self.last_processed_seq,
            "last_ack_seq": self.last_ack_seq,
            "segment_count": len([s for s in self.segments if s.is_final]),
            "started_at": self.started_at,
            "ended_at": self.ended_at,
            "error_message": self.error_message,
            "pricing_state": PRICING_STATE,
            "production_paid_admission": PRODUCTION_PAID_ADMISSION,
            "process_restart_durability": PROCESS_RESTART_DURABILITY,
        }


@dataclass
class SpeechSegment:
    segment_id: str
    sequence_start: int
    sequence_end: int
    start_ms: int
    end_ms: int
    pcm_bytes: bytes
    is_silence: bool = False

    @property
    def duration_ms(self) -> int:
        return max(0, self.end_ms - self.start_ms)

    def to_wav_bytes(self, sample_rate: int = 16000, channels: int = 1, sample_width: int = 2) -> bytes:
        out = io.BytesIO()
        with wave.open(out, "wb") as wf:
            wf.setnchannels(channels)
            wf.setsampwidth(sample_width)
            wf.setframerate(sample_rate)
            wf.writeframes(self.pcm_bytes)
        return out.getvalue()


class RealtimeAudioIngressBuffer:
    def __init__(
        self,
        sample_rate: int = 16000,
        silence_threshold_rms: float = 350.0,
        silence_duration_trigger_ms: int = 600,
        min_speech_duration_ms: int = 600,
        max_segment_duration_ms: int = 4000,
    ):
        self.sample_rate = sample_rate
        self.bytes_per_second = sample_rate * 2
        self.silence_threshold_rms = silence_threshold_rms
        self.silence_duration_trigger_ms = silence_duration_trigger_ms
        self.min_speech_duration_ms = min_speech_duration_ms
        self.max_segment_duration_ms = max_segment_duration_ms

        self._current_pcm: bytearray = bytearray()
        self._segment_start_ms: int = 0
        self._current_ms: int = 0
        self._seq_start: int = 0
        self._last_seq: int = 0
        self._silence_ms_accum: int = 0
        self._segment_counter: int = 0
        self._has_speech_in_current: bool = False

    @staticmethod
    def calculate_rms(pcm_bytes: bytes) -> float:
        if not pcm_bytes:
            return 0.0
        num_samples = len(pcm_bytes) // 2
        if num_samples == 0:
            return 0.0
        format_str = f"<{num_samples}h"
        samples = struct.unpack(format_str, pcm_bytes[: num_samples * 2])
        sum_squares = sum(s * s for s in samples)
        mean_square = sum_squares / num_samples
        return math.sqrt(mean_square)

    def push_chunk(
        self,
        seq: int,
        pcm_bytes: bytes,
        timestamp_ms: Optional[int] = None,
    ) -> List[SpeechSegment]:
        if not pcm_bytes:
            return []
        aligned_len = len(pcm_bytes) - (len(pcm_bytes) % 2)
        if aligned_len <= 0:
            return []
        valid_bytes = pcm_bytes[:aligned_len]
        chunk_duration_ms = int((aligned_len / self.bytes_per_second) * 1000)

        if (self._current_ms == 0 or len(self._current_pcm) == 0) and timestamp_ms is not None:
            self._segment_start_ms = timestamp_ms
            self._current_ms = timestamp_ms
            self._seq_start = seq
        elif timestamp_ms is not None:
            self._current_ms = timestamp_ms

        if len(self._current_pcm) == 0 or self._seq_start == 0:
            self._seq_start = seq
        self._last_seq = seq

        rms = self.calculate_rms(valid_bytes)
        is_chunk_silent = rms < self.silence_threshold_rms

        if not is_chunk_silent:
            self._has_speech_in_current = True
            self._silence_ms_accum = 0
        else:
            self._silence_ms_accum += chunk_duration_ms

        self._current_pcm.extend(valid_bytes)
        self._current_ms += chunk_duration_ms
        current_dur_ms = self._current_ms - self._segment_start_ms

        segments_to_emit: List[SpeechSegment] = []
        hit_silence_boundary = (
            self._has_speech_in_current
            and self._silence_ms_accum >= self.silence_duration_trigger_ms
            and current_dur_ms >= self.min_speech_duration_ms
        )
        hit_max_duration = current_dur_ms >= self.max_segment_duration_ms

        if hit_silence_boundary or hit_max_duration:
            segment = self._emit_current_segment()
            if segment:
                segments_to_emit.append(segment)

        return segments_to_emit

    def clear_partial(self) -> None:
        """Clears partial un-emitted audio in ingress to prevent duplication on reconnect replay.
        Resets _current_ms to _segment_start_ms to maintain timeline duration integrity
        and prevent double-counting un-emitted partial frame duration upon replay.
        """
        self._current_pcm.clear()
        self._current_ms = self._segment_start_ms
        self._seq_start = 0
        self._has_speech_in_current = False
        self._silence_ms_accum = 0

    def flush(self) -> Optional[SpeechSegment]:
        if len(self._current_pcm) > 0 and self._has_speech_in_current:
            return self._emit_current_segment()
        self._current_pcm.clear()
        self._current_ms = self._segment_start_ms
        self._seq_start = 0
        self._has_speech_in_current = False
        return None

    def _emit_current_segment(self) -> Optional[SpeechSegment]:
        if not self._current_pcm:
            return None
        self._segment_counter += 1
        seg_id = f"seg_{self._segment_counter:04d}"
        pcm_data = bytes(self._current_pcm)

        segment = SpeechSegment(
            segment_id=seg_id,
            sequence_start=self._seq_start,
            sequence_end=self._last_seq,
            start_ms=self._segment_start_ms,
            end_ms=self._current_ms,
            pcm_bytes=pcm_data,
            is_silence=not self._has_speech_in_current,
        )

        self._current_pcm.clear()
        self._segment_start_ms = self._current_ms
        self._seq_start = 0
        self._silence_ms_accum = 0
        self._has_speech_in_current = False
        return segment


# In-memory registry for active sessions & multi-worker / settlement coordination
_ACTIVE_SESSIONS: Dict[str, RealtimeTranslateSession] = {}
_SESSION_CANONICAL_ACTORS: Dict[str, str] = {}
_SESSION_UNBILLED_CHARS: Dict[str, int] = {}
_SESSION_BOT_BRIDGE_OK: Dict[str, int] = {}
_SESSION_LAST_BALANCE_AFTER: Dict[str, Optional[int]] = {}


def _db_persistence_enabled() -> bool:
    return bool(
        os.environ.get("DATABASE_PATH", "").strip()
        or os.environ.get("SQLITE_DB_PATH", "").strip()
        or os.environ.get("WEBAPP_SESSION_DB_PATH", "").strip()
    )


def _persist_realtime_session(session: RealtimeTranslateSession, *, _usage=None) -> None:
    if not _db_persistence_enabled():
        return
    try:
        from copyfast_db import transaction

        sid = session.session_id
        seg_payload = [
            {
                "segment_id": s.segment_id,
                "sequence": s.sequence,
                "start_ms": s.start_ms,
                "end_ms": s.end_ms,
                "source_text": s.source_text,
                "translated_text": s.translated_text,
                "is_final": s.is_final,
            }
            for s in session.segments
        ]
        processed_ranges = sorted(list(getattr(session, "processed_seq_set", set())))
        with transaction() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS realtime_translate_sessions (
                    session_id TEXT PRIMARY KEY,
                    owner_id TEXT NOT NULL,
                    canonical_actor_id TEXT NOT NULL,
                    state TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    source_language TEXT NOT NULL,
                    target_language TEXT NOT NULL,
                    voice_profile_id TEXT,
                    gender_preference TEXT,
                    client_device_id TEXT,
                    total_audio_ms INTEGER NOT NULL DEFAULT 0,
                    last_processed_seq INTEGER NOT NULL DEFAULT 0,
                    consumed_blocks INTEGER NOT NULL DEFAULT 0,
                    settled_blocks INTEGER NOT NULL DEFAULT 0,
                    settled_xu INTEGER NOT NULL DEFAULT 0,
                    unbilled_chars INTEGER NOT NULL DEFAULT 0,
                    bot_bridge_ok INTEGER NOT NULL DEFAULT 0,
                    processed_seqs_json TEXT NOT NULL DEFAULT '[]',
                    segments_json TEXT NOT NULL DEFAULT '[]',
                    updated_at REAL NOT NULL
                )
                """
            )
            row = conn.execute(
                "SELECT state,total_audio_ms,last_processed_seq,consumed_blocks,"
                "settled_blocks,settled_xu,unbilled_chars,bot_bridge_ok,"
                "processed_seqs_json,segments_json,owner_id "
                "FROM realtime_translate_sessions WHERE session_id=?", (sid,),
            ).fetchone()
            terminal = ("ended", "error")
            if row and str(row[10]) != str(session.config.owner_id):
                raise ValueError("Realtime snapshot owner conflict")
            stale = row and (session.last_processed_seq < row[2]
                             or session.total_audio_ms < row[1])
            closed = row and row[0] in terminal and (
                session.state.value not in terminal
                or session.last_processed_seq != row[2]
                or session.total_audio_ms != row[1])
            if stale or closed:
                if _usage is not None:
                    raise ValueError("Realtime usage snapshot is stale or terminal")
                if row[0] not in terminal and session.state.value in terminal:
                    conn.execute(
                        "UPDATE realtime_translate_sessions SET state=?,updated_at=? "
                        "WHERE session_id=?", (session.state.value, time.time(), sid),
                    )
                return
            accounting = None
            if _usage is not None:
                import copyfast_realtime_projection as projection

                projection.ensure(conn)
                projection.bootstrap(
                    conn, sid, settled_blocks=int(row[4]) if row else 0,
                    settled_xu=int(row[5]) if row else 0,
                    unbilled_chars=int(row[6]) if row else 0,
                    bridge_ok=int(row[7]) if row else 0,
                    covered_through=int(row[2]) if row else 0,
                )
                segment, chars = _usage
                projection.record_usage(
                    conn, sid, segment.segment_id,
                    sequence_start=segment.sequence_start,
                    sequence_end=segment.sequence_end, char_count=chars,
                )
                accounting = projection.project(conn, sid)
            elif conn.execute(
                "SELECT 1 FROM sqlite_master WHERE type='table' "
                "AND name='realtime_translate_projection_events'"
            ).fetchone() and conn.execute(
                "SELECT 1 FROM realtime_translate_projection_events "
                "WHERE session_id=? AND event_key='baseline'", (sid,),
            ).fetchone():
                import copyfast_realtime_projection as projection

                accounting = projection.project(conn, sid)
            if row:
                processed_ranges = sorted(set(processed_ranges) | set(json.loads(row[8])))
                # A same-progress writer may not have every committed cue in RAM.
                cues = {cue["segment_id"]: cue for cue in json.loads(row[9])}
                cues.update({cue["segment_id"]: cue for cue in seg_payload})
                seg_payload = sorted(cues.values(), key=lambda cue: cue["sequence"])
            conn.execute(
                """
                INSERT INTO realtime_translate_sessions (
                    session_id, owner_id, canonical_actor_id, state, mode,
                    source_language, target_language, voice_profile_id, gender_preference, client_device_id,
                    total_audio_ms, last_processed_seq, consumed_blocks, settled_blocks, settled_xu,
                    unbilled_chars, bot_bridge_ok, processed_seqs_json, segments_json, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(session_id) DO UPDATE SET
                    canonical_actor_id=excluded.canonical_actor_id,
                    state=excluded.state,
                    total_audio_ms=excluded.total_audio_ms,
                    last_processed_seq=excluded.last_processed_seq,
                    consumed_blocks=excluded.consumed_blocks,
                    settled_blocks=excluded.settled_blocks,
                    settled_xu=excluded.settled_xu,
                    unbilled_chars=excluded.unbilled_chars,
                    bot_bridge_ok=excluded.bot_bridge_ok,
                    processed_seqs_json=excluded.processed_seqs_json,
                    segments_json=excluded.segments_json,
                    updated_at=excluded.updated_at
                """,
                (
                    sid,
                    str(session.config.owner_id),
                    str(_SESSION_CANONICAL_ACTORS.get(sid) or session.config.owner_id),
                    session.state.value,
                    session.config.mode.value,
                    session.config.source_language,
                    session.config.target_language,
                    session.config.voice_profile_id,
                    session.config.gender_preference,
                    session.config.client_device_id,
                    int(session.total_audio_ms),
                    int(session.last_processed_seq),
                    max(int(session.consumed_blocks), int(row[3]) if row else 0),
                    accounting["settled_blocks"] if accounting else int(session.settled_blocks),
                    accounting["settled_xu"] if accounting else int(session.settled_xu),
                    accounting["unbilled_chars"] if accounting else int(_SESSION_UNBILLED_CHARS.get(sid, 0)),
                    accounting["bridge_ok"] if accounting else int(_SESSION_BOT_BRIDGE_OK.get(sid, 0)),
                    json.dumps(processed_ranges),
                    json.dumps(seg_payload, ensure_ascii=False),
                    time.time(),
                ),
            )
        if _usage is not None:
            _apply_realtime_projection(session, accounting)
    except Exception as exc:
        if _usage is not None:
            raise
        logger.debug(f"Persist realtime session skipped/failed: {exc}")


def _apply_realtime_projection(session, values):
    sid = session.session_id
    session.settled_blocks = values["settled_blocks"]
    session.settled_xu = values["settled_xu"]
    _SESSION_UNBILLED_CHARS[sid] = values["unbilled_chars"]
    _SESSION_BOT_BRIDGE_OK[sid] = values["bridge_ok"]


def _record_realtime_usage(session, segment, events):
    """Persist the existing successful-event character inputs before settlement."""
    chars = sum(len(str(event.get("translated_text") or event.get("source_text") or "").strip())
                for event in events if event.get("type") in ("stt.final", "translation.final"))
    if _db_persistence_enabled():
        _persist_realtime_session(session, _usage=(segment, chars))
    else:
        sid = session.session_id
        _SESSION_UNBILLED_CHARS[sid] = _SESSION_UNBILLED_CHARS.get(sid, 0) + chars
        _SESSION_BOT_BRIDGE_OK[sid] = _SESSION_BOT_BRIDGE_OK.get(sid, 0) + 1


def _commit_realtime_segment_success(session, segment, events):
    """Commit durable usage before exposing successful progress to live finalizers."""
    if _db_persistence_enabled():
        snapshot = RealtimeTranslateSession(session.session_id, session.config)
        snapshot.state = session.state
        snapshot.total_audio_ms = session.total_audio_ms
        snapshot.last_processed_seq = session.last_processed_seq
        snapshot.consumed_blocks = session.consumed_blocks
        snapshot.settled_blocks, snapshot.settled_xu = session.settled_blocks, session.settled_xu
        snapshot.processed_seq_set = set(session.processed_seq_set)
        snapshot.committed_range_keys = set(session.committed_range_keys)
        snapshot.segments = list(session.segments)
        is_new, _, _ = snapshot.commit_segment_success(segment, events)
        if is_new:
            _record_realtime_usage(snapshot, segment, events)
            session.settled_blocks, session.settled_xu = snapshot.settled_blocks, snapshot.settled_xu
    result = session.commit_segment_success(segment, events)
    if result[0] and not _db_persistence_enabled():
        _record_realtime_usage(session, segment, events)
    return result


def _realtime_settlement_remainder(session):
    if not _db_persistence_enabled():
        return (_SESSION_UNBILLED_CHARS.get(session.session_id, 0),
                max(0, session.consumed_blocks - session.settled_blocks), False)
    from copyfast_db import read_transaction

    with read_transaction() as conn:
        row = conn.execute(
            "SELECT unbilled_chars,consumed_blocks,settled_blocks FROM "
            "realtime_translate_sessions WHERE session_id=?", (session.session_id,),
        ).fetchone()
        pending = conn.execute(
            "SELECT 1 FROM sqlite_master WHERE name='realtime_translate_projection_events'"
        ).fetchone() and conn.execute(
            "SELECT 1 FROM realtime_translate_projection_events WHERE session_id=? "
            "AND kind='receipt' AND state='pending'", (session.session_id,),
        ).fetchone()
    return (int(row[0]), max(0, int(row[1]) - int(row[2])), bool(pending)) if row else (0, 0, False)


def _get_or_load_session(session_id: str) -> Optional[RealtimeTranslateSession]:
    existing = _ACTIVE_SESSIONS.get(session_id)
    if existing is not None:
        return existing
    if not _db_persistence_enabled():
        return None
    try:
        from copyfast_db import read_transaction

        with read_transaction() as conn:
            row = conn.execute(
                """
                SELECT owner_id, canonical_actor_id, state, mode, source_language, target_language,
                       voice_profile_id, gender_preference, client_device_id,
                       total_audio_ms, last_processed_seq, consumed_blocks, settled_blocks, settled_xu,
                       unbilled_chars, bot_bridge_ok, processed_seqs_json, segments_json
                FROM realtime_translate_sessions
                WHERE session_id = ?
                """,
                (session_id,),
            ).fetchone()
        if not row:
            return None
        mode_enum = (
            RealtimeTranslateMode(row[3])
            if row[3] in RealtimeTranslateMode._value2member_map_
            else RealtimeTranslateMode.LIVE_DUB_BILINGUAL
        )
        config = RealtimeSessionConfig(
            owner_id=row[0],
            source_language=row[4],
            target_language=row[5],
            mode=mode_enum,
            voice_profile_id=row[6],
            gender_preference=row[7] or "male",
            client_device_id=row[8],
        )
        session = RealtimeTranslateSession(session_id, config)
        try:
            session.state = RealtimeSessionState(row[2])
        except Exception:
            pass
        session.total_audio_ms = int(row[9] or 0)
        session.last_processed_seq = int(row[10] or 0)
        session.last_ack_seq = session.last_processed_seq
        session.consumed_blocks = int(row[11] or 0)
        session.settled_blocks = int(row[12] or 0)
        session.settled_xu = int(row[13] or 0)
        try:
            session.processed_seq_set = set(json.loads(row[16] or "[]"))
        except Exception:
            pass
        try:
            for s in json.loads(row[17] or "[]"):
                session.add_segment(
                    RealtimeTranscriptSegment(
                        segment_id=s["segment_id"],
                        sequence=int(s["sequence"]),
                        start_ms=int(s["start_ms"]),
                        end_ms=int(s["end_ms"]),
                        source_text=s.get("source_text", ""),
                        translated_text=s.get("translated_text", ""),
                        is_final=bool(s.get("is_final", True)),
                    )
                )
        except Exception:
            pass
        _SESSION_CANONICAL_ACTORS[session_id] = str(row[1] or row[0])
        _SESSION_UNBILLED_CHARS[session_id] = int(row[14] or 0)
        _SESSION_BOT_BRIDGE_OK[session_id] = int(row[15] or 0)
        _ACTIVE_SESSIONS[session_id] = session
        _ACTIVE_INGRESS_BUFFERS.setdefault(session_id, RealtimeAudioIngressBuffer())
        return session
    except Exception as exc:
        logger.debug(f"Load realtime session from DB skipped/failed: {exc}")
        return None


async def _settle_realtime_slice(
    session: RealtimeTranslateSession,
    *,
    block_count: int = 0,
    is_final: bool = False,
    _tail_pass: bool = False,
) -> Optional[Dict[str, Any]]:
    """Debits canonical 2x SubDub Xu in Bot ledger for processed realtime audio/text."""
    sid = session.session_id
    if is_final:
        session._final_settlement_attempted = True
    try:
        from copyfast_bridge import CoreBridgeClient, bridge_request

        if not CoreBridgeClient().configured:
            return None
        durable = _db_persistence_enabled()
        if durable:
            import copyfast_realtime_projection as projection
            from copyfast_db import transaction

            _persist_realtime_session(session)
            with transaction() as conn:
                projection.ensure(conn)
                row = conn.execute(
                    "SELECT canonical_actor_id,settled_blocks,settled_xu,unbilled_chars,"
                    "bot_bridge_ok,last_processed_seq,total_audio_ms,mode,voice_profile_id,consumed_blocks "
                    "FROM realtime_translate_sessions WHERE session_id=?", (sid,),
                ).fetchone()
                if row is None:
                    raise ValueError("Realtime receipt requires a durable session")
                projection.bootstrap(
                    conn, sid, settled_blocks=int(row[1]), settled_xu=int(row[2]),
                    unbilled_chars=int(row[3]), bridge_ok=int(row[4]),
                    covered_through=int(row[5]),
                )
                values = projection.project(conn, sid)
                pending = conn.execute(
                    "SELECT payload_json FROM realtime_translate_projection_events "
                    "WHERE session_id=? AND kind='receipt' AND state='pending'", (sid,),
                ).fetchone()
                if pending:
                    payload = json.loads(pending[0])["request"]
                else:
                    unbilled_chars = values["unbilled_chars"]
                    if is_final:
                        block_count = max(int(block_count), int(row[9]) - values["settled_blocks"])
                    if block_count <= 0 and not (
                        is_final and unbilled_chars > 0 and values["bridge_ok"] > 0
                    ):
                        _apply_realtime_projection(session, values)
                        return None
                    actor_id = str(row[0]).strip()
                    if not actor_id:
                        return None
                    idemp = f"rt:{sid}:{'final' if is_final else 'blk'}:b{values['settled_blocks']}:seq{row[5]}:c{unbilled_chars}"
                    payload = projection.prepare(conn, sid, {
                        "session_id": sid, "actor_id": actor_id,
                        "idempotency_key": idemp, "mode": row[7],
                        "char_count": unbilled_chars, "block_count": max(0, int(block_count)),
                        "audio_seconds": round(row[6] / 1000.0, 2),
                        "voice_profile_id": row[8], "is_final": bool(is_final),
                    })
            _apply_realtime_projection(session, values)
        else:
            unbilled_chars = int(_SESSION_UNBILLED_CHARS.get(sid, 0))
            if block_count <= 0 and not (
                is_final and unbilled_chars > 0 and _SESSION_BOT_BRIDGE_OK.get(sid, 0) > 0
            ):
                return None
            actor_id = str(_SESSION_CANONICAL_ACTORS.get(sid) or session.config.owner_id).strip()
            if not actor_id:
                return None
            idemp = f"rt:{sid}:{'final' if is_final else 'blk'}:b{session.settled_blocks}:seq{session.last_processed_seq}:c{unbilled_chars}"
            payload = {
                "session_id": sid, "actor_id": actor_id, "idempotency_key": idemp,
                "mode": session.config.mode.value, "char_count": unbilled_chars,
                "block_count": max(0, int(block_count)),
                "audio_seconds": round(session.total_audio_ms / 1000.0, 2),
                "voice_profile_id": session.config.voice_profile_id,
                "is_final": bool(is_final),
            }
        actor_id = payload["actor_id"]
        res = await bridge_request(
            "POST",
            "/internal/v1/realtime/settle",
            payload=payload,
            actor_id=actor_id,
        )
        if not isinstance(res, dict):
            return None
        data = res.get("data") if isinstance(res.get("data"), dict) and "amount_xu" not in res else res
        if res.get("ok"):
            charged = int(data.get("amount_xu") or 0)
            if durable:
                with transaction() as conn:
                    values = projection.acknowledge(
                        conn, sid, payload["idempotency_key"], amount_xu=charged,
                    )
                    conn.execute(
                        "UPDATE realtime_translate_sessions SET settled_blocks=?,settled_xu=?,"
                        "unbilled_chars=?,bot_bridge_ok=?,updated_at=? WHERE session_id=?",
                        (values["settled_blocks"], values["settled_xu"],
                         values["unbilled_chars"], values["bridge_ok"], time.time(), sid),
                    )
                _apply_realtime_projection(session, values)
            else:
                _SESSION_UNBILLED_CHARS[sid] = 0
                session.settled_blocks += max(0, int(block_count))
                session.settled_xu += charged
                _persist_realtime_session(session)
            bal_after = data.get("balance_after")
            if isinstance(bal_after, (int, float)):
                _SESSION_LAST_BALANCE_AFTER[sid] = int(bal_after)
            settle_status = str(data.get("status") or "").strip()
            if settle_status in ("", "failed", "completed"):
                if data.get("exempt"):
                    settle_status = "exempt"
                elif charged > 0:
                    settle_status = "settled"
                else:
                    settle_status = "no_billable_usage"
            event = {
                "type": "settlement.updated",
                "session_id": sid,
                "status": settle_status,
                "xu_charged": charged,
                "total_xu_consumed": session.settled_xu,
                "balance_after": bal_after,
                "exempt": bool(data.get("exempt", False)),
            }
            if durable and is_final:
                chars, blocks, pending_receipt = _realtime_settlement_remainder(session)
                if chars > 0 or blocks > 0 or pending_receipt:
                    # One separate uncovered tail is not a retry of the frozen intent.
                    tail = (await _settle_realtime_slice(
                        session, block_count=blocks, is_final=True, _tail_pass=True,
                    )) if not _tail_pass else None
                    if tail and tail.get("type") == "settlement.updated":
                        tail["xu_charged"] += event["xu_charged"]
                        return tail
                    event["status"] = "pending"
                    event["settlement_pending"] = True
            return event
        err_code = str(res.get("error_code") or "")
        if err_code in {"INSUFFICIENT_FUNDS", "CORE_BRIDGE_PAYMENT_REQUIRED"} or res.get("status_code") == 402:
            return {
                "type": "session.error",
                "error_code": "INSUFFICIENT_FUNDS",
                "message": res.get("message") or "Số dư Xu không đủ để tiếp tục Dịch trực tiếp.",
            }
    except Exception as exc:
        logger.warning(f"Realtime settlement call failed safely: {exc}")
    return None
_ACTIVE_INGRESS_BUFFERS: Dict[str, RealtimeAudioIngressBuffer] = {}


def get_stream_secret() -> str:
    """Retrieves secret for signing stream tokens. FAILS CLOSED if not set."""
    secret = os.environ.get("REALTIME_STREAM_SECRET", "").strip()
    if not secret or len(secret) < 16:
        raise RuntimeError("REALTIME_STREAM_SECRET_NOT_CONFIGURED")
    return secret


def generate_stream_token(
    session_id: str,
    owner_id: str,
    device_id: str,
    expires_at: int,
    nonce: Optional[str] = None,
) -> str:
    secret = get_stream_secret()
    nonce_val = nonce or uuid.uuid4().hex[:8]
    payload = f"{session_id}:{owner_id}:{device_id}:{expires_at}:{nonce_val}"
    signature = hmac.new(
        secret.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    token_data = {
        "session_id": session_id,
        "owner_id": owner_id,
        "device_id": device_id,
        "exp": expires_at,
        "nonce": nonce_val,
        "sig": signature,
    }
    return base64.urlsafe_b64encode(json.dumps(token_data).encode("utf-8")).decode("ascii")


def verify_stream_token(token: str, session_id: str) -> Optional[Tuple[str, str]]:
    try:
        secret = get_stream_secret()
        token_clean = token.strip()
        trans = token_clean.replace("-", "+").replace("_", "/")
        raw_bytes = base64.b64decode(trans.encode("ascii"), validate=True)
        raw = raw_bytes.decode("utf-8")
        data = json.loads(raw)
        if data.get("session_id") != session_id:
            return None
        if time.time() > data.get("exp", 0):
            return None
        nonce_val = data.get("nonce", "")
        device_id = data.get("device_id", "")
        owner_id = data.get("owner_id", "")
        payload = f"{data['session_id']}:{owner_id}:{device_id}:{data['exp']}:{nonce_val}"
        expected_sig = hmac.new(
            secret.encode("utf-8"),
            payload.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        if hmac.compare_digest(data.get("sig", ""), expected_sig):
            return str(owner_id), str(device_id)
    except Exception:
        return None
    return None


_TEST_PRICING_ADMISSION_OVERRIDE: Optional[Callable[[RealtimeTranslateMode], bool]] = None


def set_test_pricing_admission_override(override: Optional[Callable[[RealtimeTranslateMode], bool]]) -> None:
    """Sets a server-side test authority for pricing admission in provider-free tests."""
    global _TEST_PRICING_ADMISSION_OVERRIDE
    _TEST_PRICING_ADMISSION_OVERRIDE = override


def is_pricing_admission_allowed(
    mode: RealtimeTranslateMode,
    account: Optional[dict] = None,
) -> bool:
    """Determines whether realtime session admission is allowed.

    Owner Rule: Realtime Translate is priced at 2x SubDub rate.
    Admission is strictly gated: ONLY accounts with deposited funds (balance_xu > 0 or confirmed topups)
    can create live translate sessions. Unpaid/zero-balance accounts fail closed with 402.
    Client/test bypass flags can NEVER bypass production environment.
    """
    env_name = (
        os.environ.get("ENV")
        or os.environ.get("ENVIRONMENT")
        or os.environ.get("TOAN_AAS_ENV")
        or ""
    ).lower()
    is_production = env_name in ("production", "prod", "live")
    if is_production:
        # In production, bypass flag is completely ignored.
        # Only accounts with verified deposited balance > 0 are admitted.
        has_paid_balance = False
        if account and isinstance(account, dict):
            role_val = str(account.get("role") or account.get("role_cache") or "").strip().lower()
            if role_val == "admin":
                has_paid_balance = True
            for balance_key in ("balance_xu", "credits", "balance"):
                if has_paid_balance:
                    break
                val = account.get(balance_key)
                if val is not None and isinstance(val, (int, float)) and val > 0:
                    has_paid_balance = True
                    break
            if not has_paid_balance:
                canonical_uid = str(account.get("canonical_user_id") or account.get("id") or "").strip()
                if canonical_uid and canonical_uid != "paid_test_user":
                    try:
                        from copyfast_db import read_transaction
                        with read_transaction() as conn:
                            row = conn.execute(
                                "SELECT SUM(amount_xu) FROM web_manual_topup_credit_operations WHERE canonical_user_id=? AND status='COMPLETED'",
                                (canonical_uid,),
                            ).fetchone()
                            if row and row[0] and row[0] > 0:
                                has_paid_balance = True
                    except Exception:
                        pass
        return has_paid_balance

    if _TEST_PRICING_ADMISSION_OVERRIDE is not None:
        return bool(_TEST_PRICING_ADMISSION_OVERRIDE(mode))

    is_test_env = (
        os.environ.get("ENV") == "test"
        or os.environ.get("TESTING") == "1"
        or os.environ.get("CI") == "true"
        or os.environ.get("PYTEST_CURRENT_TEST") is not None
    )
    if is_test_env and os.environ.get("REALTIME_ALLOW_UNPRICED_TEST_SESSION") == "1":
        return True

    return False


class CreateSessionRequest(BaseModel):
    source_language: str = Field(default="auto", description="Source audio language (e.g. en, zh, ja, auto)")
    target_language: str = Field(default="vi", description="Target translated language (e.g. vi)")
    mode: str = Field(default="LIVE_DUB_BILINGUAL", description="Mode: CAPTION_ONLY, CAPTION_TRANSLATE, LIVE_DUB, LIVE_DUB_BILINGUAL")
    voice_profile_id: Optional[str] = Field(default=None, description="Optional Voice Vault profile ID")
    gender_preference: Optional[str] = Field(default="male", description="male or female")
    device_id: Optional[str] = Field(default=None, description="Client device identifier")


class SessionResponse(BaseModel):
    ok: bool
    session_id: str
    stream_token: str
    websocket_url: str
    mode: str
    target_language: str


@router.post("/sessions", response_model=SessionResponse)
async def create_live_translate_session(
    req: CreateSessionRequest,
    request: Request,
    account: dict = Depends(require_account),
) -> SessionResponse:
    """Creates a new real-time translation session requiring authenticated account."""
    owner_id = str(account.get("id") or account.get("account_id") or "").strip()
    if not owner_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="CREATE_OWNER_AUTH: Invalid account identity")

    mode_enum = (
        RealtimeTranslateMode(req.mode)
        if req.mode in RealtimeTranslateMode._value2member_map_
        else RealtimeTranslateMode.LIVE_DUB_BILINGUAL
    )

    is_admin_role = str(account.get("role") or account.get("role_cache") or "").strip().lower() == "admin"
    canonical_actor_id = str(account.get("canonical_user_id") or "").strip()
    effective_account = dict(account)
    if canonical_actor_id and not any(
        isinstance(effective_account.get(k), (int, float))
        for k in ("balance_xu", "credits", "balance")
    ):
        wallet_unavailable = "Chưa thể kiểm tra số dư Xu. Vui lòng thử lại sau."
        try:
            from copyfast_bridge import CoreBridgeClient, bridge_request

            if not CoreBridgeClient().configured:
                raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=wallet_unavailable)
            wallet_res = await bridge_request(
                "GET",
                "/internal/v1/wallet",
                params={"user_id": canonical_actor_id},
                actor_id=canonical_actor_id,
            )
            if not isinstance(wallet_res, dict):
                raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=wallet_unavailable)
            w_data = wallet_res.get("data") or {}
            bal = w_data.get("balance_xu", w_data.get("balance"))
            numeric_balance = type(bal) in (int, float) and math.isfinite(bal)
            if wallet_res.get("ok") and numeric_balance:
                effective_account["balance_xu"] = bal
            elif not wallet_res.get("ok") and wallet_res.get("error_code") == "WALLET_LEDGER_UNRECONCILED":
                # Preserve the existing canonical admin exception, but never
                # treat a failed bridge authentication as that exception.
                if not is_admin_role:
                    raise HTTPException(
                        status_code=status.HTTP_402_PAYMENT_REQUIRED,
                        detail=str(wallet_res.get("message") or "Ví Xu đang chờ đối soát số dư."),
                    )
                if numeric_balance and bal > 0:
                    effective_account["balance_xu"] = bal
            else:
                raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=wallet_unavailable)
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=wallet_unavailable,
            ) from None

    # PRICING ADMISSION CHECK (Owner approved 2x SubDub pricing; requires paid account)
    if not is_pricing_admission_allowed(mode_enum, account=effective_account):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"PRICING_NOT_CONFIGURED: Tài khoản cần có số dư Xu để sử dụng tính năng dịch trực tiếp (Cước phí 2x SubDub). Vui lòng nạp Xu tại app.toanaas.vn/wallet/topup.",
        )

    session_id = f"rts_{uuid.uuid4().hex[:12]}"
    device_id = req.device_id or f"dev_{uuid.uuid4().hex[:8]}"

    config = RealtimeSessionConfig(
        owner_id=owner_id,
        source_language=req.source_language,
        target_language=req.target_language,
        mode=mode_enum,
        voice_profile_id=req.voice_profile_id,
        gender_preference=req.gender_preference or "male",
        client_device_id=device_id,
    )

    session = RealtimeTranslateSession(session_id, config)
    _ACTIVE_SESSIONS[session_id] = session
    _SESSION_CANONICAL_ACTORS[session_id] = canonical_actor_id or owner_id
    _SESSION_UNBILLED_CHARS[session_id] = 0
    _SESSION_BOT_BRIDGE_OK[session_id] = 0
    _ACTIVE_INGRESS_BUFFERS[session_id] = RealtimeAudioIngressBuffer()
    _persist_realtime_session(session)

    exp = int(time.time()) + TOKEN_TTL_SECONDS
    try:
        stream_token = generate_stream_token(session_id, owner_id, device_id, exp)
    except RuntimeError as e:
        logger.error(f"Failed to generate stream token (fail closed): {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Server stream security configuration missing")

    ws_url = f"/api/v1/live-translate/sessions/{session_id}/stream?token={stream_token}&early_events=true"

    return SessionResponse(
        ok=True,
        session_id=session_id,
        stream_token=stream_token,
        websocket_url=ws_url,
        mode=mode_enum.value,
        target_language=req.target_language,
    )


@router.get("/sessions/{session_id}")
async def get_session_status(
    session_id: str,
    account: dict = Depends(require_account),
) -> Dict[str, Any]:
    """Retrieves session metadata, enforcing owner isolation (STATUS_OWNER_AUTH)."""
    owner_id = str(account.get("id") or account.get("account_id") or "").strip()
    session = _get_or_load_session(session_id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if str(session.config.owner_id) != owner_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: session belongs to another owner")
    return {"ok": True, **session.to_dict()}


@router.post("/sessions/{session_id}/stop")
async def stop_session(
    session_id: str,
    request: Request = None,
    token: Optional[str] = Query(None),
    account: Optional[dict] = Depends(lambda: None),
) -> Dict[str, Any]:
    """Idempotently stops a session, enforcing owner isolation (STOP_OWNER_AUTH).
    Supports either session cookie account authentication OR stream token authentication.
    """
    owner_id = ""
    if account and isinstance(account, dict):
        owner_id = str(account.get("id") or account.get("account_id") or "").strip()

    if not owner_id and token:
        token_claims = verify_stream_token(token, session_id)
        if token_claims and token_claims[0]:
            owner_id = str(token_claims[0]).strip()

    if not owner_id and request:
        auth_header = request.headers.get("Authorization", "").strip()
        if auth_header.lower().startswith("bearer "):
            bearer = auth_header[7:].strip()
            token_claims = verify_stream_token(bearer, session_id)
            if token_claims and token_claims[0]:
                owner_id = str(token_claims[0]).strip()
        if not owner_id:
            try:
                acc = require_account(request)
                if acc:
                    owner_id = str(acc.get("id") or acc.get("account_id") or "").strip()
            except Exception:
                pass

    if not owner_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required: valid session cookie or stream token required",
        )

    session = _get_or_load_session(session_id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if str(session.config.owner_id) != owner_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: session belongs to another owner")

    if getattr(session, "_early_events_protocol", False):
        from copyfast_realtime_stream_gateway import stop_realtime_pipeline
        await stop_realtime_pipeline(session_id)
    await _settle_realtime_slice(session, block_count=0, is_final=True)
    session.end()
    _persist_realtime_session(session)
    _ACTIVE_INGRESS_BUFFERS.pop(session_id, None)
    try:
        settlement_pending = any(_realtime_settlement_remainder(session))
    except Exception:
        settlement_pending = True
    return {
        "ok": True,
        "session_id": session_id,
        "state": session.state.value,
        "settled_xu": session.settled_xu,
        "balance_after": _SESSION_LAST_BALANCE_AFTER.get(session_id),
        "settlement_pending": settlement_pending,
    }


@router.get("/sessions/{session_id}/export")
async def export_session_subtitles(
    session_id: str,
    format: str = Query("srt", pattern="^(srt|vtt)$"),
    account: dict = Depends(require_account),
) -> Dict[str, Any]:
    """Exports transcript as SRT or WebVTT subtitles, enforcing owner scope (EXPORT_OWNER_AUTH)."""
    owner_id = str(account.get("id") or account.get("account_id") or "").strip()
    session = _ACTIVE_SESSIONS.get(session_id)
    if session is not None and str(session.config.owner_id) != owner_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: session belongs to another owner")

    # Export a detached snapshot, never replacing a live worker's session/counters.
    if _db_persistence_enabled():
        try:
            from copyfast_db import read_transaction

            with read_transaction() as conn:
                row = conn.execute(
                    """SELECT owner_id, last_processed_seq, segments_json
                       FROM realtime_translate_sessions WHERE session_id=?""",
                    (session_id,),
                ).fetchone()
            if row:
                if str(row[0]) != owner_id:
                    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: session belongs to another owner")
                if session is None or int(row[1] or 0) >= session.last_processed_seq:
                    snapshot = RealtimeTranslateSession(
                        session_id, RealtimeSessionConfig(owner_id=owner_id),
                    )
                    snapshot.segments = [
                        RealtimeTranscriptSegment(**entry)
                        for entry in json.loads(row[2] or "[]")
                    ]
                    session = snapshot
        except HTTPException:
            raise
        except Exception:
            logger.debug("Realtime export snapshot unavailable; preserving cached transcript")
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if str(session.config.owner_id) != owner_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden: session belongs to another owner")

    content = session.export_srt(owner_id) if format == "srt" else session.export_vtt(owner_id)
    return {"ok": True, "format": format, "content": content}


def get_chrome_extension_zip_bytes() -> bytes:
    """Builds an in-memory zip archive of the chrome-live-translate extension."""
    import zipfile
    from pathlib import Path
    ext_dir = Path(__file__).resolve().parent / "extensions" / "chrome-live-translate"
    if not ext_dir.is_dir():
        cand = Path("D:/TOANAAS/toan-aas-standalone/extensions/chrome-live-translate")
        if cand.is_dir():
            ext_dir = cand

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in ext_dir.rglob("*"):
            if file_path.is_file():
                rel_path = file_path.relative_to(ext_dir)
                zf.write(file_path, arcname=str(rel_path).replace("\\", "/"))
    return buf.getvalue()


@router.get("/extension-download")
@router.get("/extension.zip")
async def download_live_translate_extension() -> Response:
    """Provides downloadable zip archive of the Chrome Live Translate & Dub extension."""
    try:
        data = get_chrome_extension_zip_bytes()
    except Exception as e:
        logger.error(f"Failed to package chrome extension zip: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Không thể tạo gói extension")

    return Response(
        content=data,
        media_type="application/zip",
        headers={
            "Content-Disposition": 'attachment; filename="toan-aas-chrome-live-translate.zip"',
            "Cache-Control": "public, max-age=300",
        },
    )


class BotBridgeResponse(list):
    """Encapsulates canonical Bot bridge events and execution outcome.

    Inherits from list for backward-compatibility with code iterating directly over safe events.
    Exposes status ('success', 'permanent_rejection', 'transient_failure'), error_code, and error_detail.
    """
    def __init__(
        self,
        events: Optional[List[Dict[str, Any]]] = None,
        status: str = "success",
        error_code: str = "",
        error_detail: str = "",
        status_code: int = 200,
    ):
        super().__init__(events or [])
        self.status = status  # 'success' | 'permanent_rejection' | 'transient_failure'
        self.error_code = error_code
        self.error_detail = error_detail
        self.status_code = status_code
        self.ok = (status == "success")


async def forward_segment_to_bot(
    session: RealtimeTranslateSession,
    sequence: int,
    speech_seg: SpeechSegment,
) -> BotBridgeResponse:
    """Signs and forwards audio segment to Bot canonical internal realtime route via actual Core Bridge."""

    bridge_actor_id = str(_SESSION_CANONICAL_ACTORS.get(session.session_id) or session.config.owner_id)
    payload = {
        "session_id": session.session_id,
        "actor_id": bridge_actor_id,
        "sequence": sequence,
        "segment_id": speech_seg.segment_id,
        "pcm_bytes_b64": base64.b64encode(speech_seg.pcm_bytes).decode("ascii"),
        "start_ms": speech_seg.start_ms,
        "end_ms": speech_seg.end_ms,
        "source_language": session.config.source_language,
        "target_language": session.config.target_language,
        "mode": session.config.mode.value,
        "voice_profile_id": session.config.voice_profile_id,
        "gender_preference": session.config.gender_preference,
    }

    try:
        from copyfast_bridge import bridge_request
        bridge_res = await bridge_request(
            "POST",
            "/internal/v1/realtime/process-chunk",
            payload=payload,
            actor_id=bridge_actor_id,
        )
        if isinstance(bridge_res, dict):
            events = bridge_res.get("events")
            if events is None and isinstance(bridge_res.get("data"), dict):
                events = bridge_res["data"].get("events")

            if bridge_res.get("ok", True) and events is not None:
                return BotBridgeResponse(
                    events=events if isinstance(events, list) else [],
                    status="success",
                    status_code=200,
                )

            err_code = str(bridge_res.get("error_code") or "")
            err_msg = str(bridge_res.get("message") or "")
            status_name = str(bridge_res.get("status") or "")

            is_permanent = (
                err_code in {
                    "CORE_BRIDGE_FORBIDDEN",
                    "CORE_BRIDGE_UNAUTHORIZED",
                    "CORE_BRIDGE_UNPROCESSABLE",
                    "CORE_BRIDGE_BAD_REQUEST",
                    "FOREIGN_PROFILE_BLOCKED",
                    "DELETED_PROFILE_BLOCKED",
                    "NOT_READY_PROFILE_BLOCKED",
                    "MISSING_PROFILE_BLOCKED",
                    "MISSING_PROVIDER_VOICE_ID",
                    "VOICE_VALIDATION_FAILED",
                    "ACTOR_BODY_HEADER_MISMATCH",
                }
                or "PROFILE" in err_code
                or "VOICE" in err_code
                or "AUTH" in err_code
                or "ACTOR" in err_code
                or "SIGNATURE" in err_code
            )

            if is_permanent:
                return BotBridgeResponse(
                    events=[],
                    status="permanent_rejection",
                    error_code=err_code or "PERMANENT_REJECTION",
                    error_detail=err_msg or status_name,
                    status_code=422 if "PROFILE" in err_code or "VOICE" in err_code else 400,
                )
            else:
                return BotBridgeResponse(
                    events=[],
                    status="transient_failure",
                    error_code=err_code or "CORE_BRIDGE_UNAVAILABLE",
                    error_detail=err_msg or status_name,
                    status_code=503,
                )
    except Exception as e:
        logger.error(f"Core bridge call to Bot realtime failed: {e}")
        return BotBridgeResponse(
            events=[],
            status="transient_failure",
            error_code="CORE_BRIDGE_UNAVAILABLE",
            error_detail=str(e),
            status_code=503,
        )

    return BotBridgeResponse(
        events=[],
        status="transient_failure",
        error_code="CORE_BRIDGE_INVALID_RESPONSE",
        status_code=500,
    )


@router.websocket("/sessions/{session_id}/stream")
async def websocket_live_stream(websocket: WebSocket, session_id: str, token: str = Query(...), early_events: bool = False):
    """WebSocket bidirectional live streaming route for audio and subtitles.

    Enforces:
    1. WS_OWNER_AUTH: Valid stream token signature and expiration.
    2. TOKEN_OWNER_ID == SESSION_OWNER_ID verification.
    3. Monotonic sequence deduplication and server ACK.
    4. Client reconnect handling.
    """
    token_res = verify_stream_token(token, session_id)
    if not token_res:
        await websocket.close(code=4401, reason="Unauthorized or invalid stream token")
        return
    token_owner_id, token_device_id = token_res

    session = _get_or_load_session(session_id)
    ingress = _ACTIVE_INGRESS_BUFFERS.setdefault(session_id, RealtimeAudioIngressBuffer()) if session else None
    if not session or not ingress:
        await websocket.close(code=4404, reason="Session not found")
        return

    # Verify TOKEN_OWNER_ID == SESSION_OWNER_ID
    if str(token_owner_id) != str(session.config.owner_id):
        await websocket.close(code=4403, reason="Forbidden: token owner mismatch")
        return

    await websocket.accept()
    socket_lease: int = session.acquire_socket_lease(websocket)
    if session.state == RealtimeSessionState.CREATED:
        session.start()
    elif session.state == RealtimeSessionState.PAUSED:
        session.resume()

    explicitly_ended: bool = False

    try:
        await websocket.send_json({
            "type": "session.ready",
            "session_id": session_id,
            "mode": session.config.mode.value,
            "target_language": session.config.target_language,
            "last_ack_seq": session.last_ack_seq,
        })

        if early_events or getattr(session, "_early_events_protocol", False):
            session._early_events_protocol = True
            from copyfast_realtime_stream_gateway import run_streaming_socket
            await run_streaming_socket(websocket, session, ingress, socket_lease)
            return

        while True:
            if not session.is_socket_lease_active(socket_lease):
                logger.info(
                    f"Session {session_id} socket lease {socket_lease} superseded by active lease {session.current_socket_lease}. Closing stale socket."
                )
                await websocket.close(code=4409, reason="Socket lease superseded by newer connection")
                break

            message = await websocket.receive()

            # CRITICAL (RT-FIX11): LEASE_RECHECK_AFTER_RECEIVE
            # Re-check lease immediately after unblocking from receive()
            if not session.is_socket_lease_active(socket_lease):
                logger.info(
                    f"Session {session_id} socket lease {socket_lease} superseded during receive. "
                    f"Active lease: {session.current_socket_lease}. Dropping message and closing stale socket."
                )
                await websocket.close(code=4409, reason="Socket lease superseded during receive")
                break

            if "bytes" in message and message["bytes"]:
                if not session.is_socket_lease_active(socket_lease):
                    await websocket.close(code=4409, reason="Socket lease superseded")
                    break
                raw = message["bytes"]
                if len(raw) < 4:
                    continue

                seq = struct.unpack("<I", raw[:4])[0]
                pcm_bytes = raw[4:]
                chunk_dur_ms = int((len(pcm_bytes) / 32000) * 1000)

                if not session.accept_audio_sequence(seq, duration_ms=chunk_dur_ms):
                    await websocket.send_json({"type": "ack", "seq": seq, "status": "duplicate_ignored"})
                    continue

                if seq in session.pending_retry_segments:
                    # Retry of pending segment covering range: reuse stored SpeechSegment directly;
                    # DO NOT re-ingest PCM into ingress buffer (PENDING_RANGE_PCM_REINGEST_COUNT=0)!
                    completed_segments = [session.pending_retry_segments[seq]]
                elif seq in session.inflight_claims_by_seq:
                    # Replay of sequence belonging to an active in-flight segment claim:
                    # Reuse stored SpeechSegment directly; DO NOT re-ingest PCM into ingress buffer!
                    speech_seg, _ = session.inflight_claims_by_seq[seq]
                    completed_segments = [speech_seg]
                elif seq in session.buffered_seq_set:
                    # Frame already buffered in ingress awaiting VAD segment boundary: ignore duplicate PCM!
                    await websocket.send_json({"type": "buffered", "seq": seq})
                    continue
                else:
                    completed_segments = ingress.push_chunk(seq=seq, pcm_bytes=pcm_bytes)

                if completed_segments:
                    for speech_seg in completed_segments:
                        # 1. Fast path: range already committed and processed
                        if session.is_range_processed(speech_seg.sequence_start, speech_seg.sequence_end):
                            if session.is_socket_lease_active(socket_lease):
                                await websocket.send_json({"type": "ack", "seq": speech_seg.sequence_end})
                            continue

                        if not session.is_socket_lease_active(socket_lease):
                            logger.info(f"Socket lease {socket_lease} superseded before Bot bridge call. Aborting.")
                            await websocket.close(code=4409, reason="Socket lease superseded before Bot bridge")
                            break

                        # 2. Segment claim & handoff: exactly-once Bot bridge execution per segment
                        claim_outcome: Optional[SegmentClaimOutcome] = None

                        if speech_seg.segment_id in session.completed_segment_results:
                            claim_outcome = session.completed_segment_results[speech_seg.segment_id]
                        elif speech_seg.segment_id in session.segment_claims:
                            claim_future = session.segment_claims[speech_seg.segment_id]
                            try:
                                claim_outcome = await asyncio.shield(claim_future)
                            except Exception as claim_err:
                                logger.warning(f"Error awaiting segment claim {speech_seg.segment_id}: {claim_err}")
                                claim_outcome = None
                        else:
                            loop = asyncio.get_running_loop()
                            claim_future = loop.create_future()
                            session.register_inflight_claim(speech_seg, claim_future)
                            try:
                                bridge_res = await forward_segment_to_bot(session, speech_seg.sequence_end, speech_seg)
                                if bridge_res is None:
                                    claim_outcome = None
                                elif bridge_res.status == "success":
                                    # Exactly-once session outcome commit by claim leader:
                                    _, ack_seq, _ = _commit_realtime_segment_success(session, speech_seg, bridge_res)
                                    claim_outcome = SegmentClaimOutcome(
                                        segment_id=speech_seg.segment_id,
                                        sequence_start=speech_seg.sequence_start,
                                        sequence_end=speech_seg.sequence_end,
                                        status="success",
                                        events=list(bridge_res),
                                        ack_seq=ack_seq,
                                        committed=True,
                                    )
                                    session.record_completed_segment(speech_seg.segment_id, claim_outcome)
                                elif bridge_res.status == "permanent_rejection":
                                    # Exactly-once permanent rejection commit by claim leader:
                                    session.commit_segment_permanent_rejection(speech_seg)
                                    err_code = getattr(bridge_res, "error_code", "PERMANENT_REJECTION") or "PERMANENT_REJECTION"
                                    safe_err_event = {
                                        "type": "error",
                                        "error_code": err_code,
                                        "message": "Speech processing rejected by server authority.",
                                        "sequence": speech_seg.sequence_end,
                                        "sequence_start": speech_seg.sequence_start,
                                        "sequence_end": speech_seg.sequence_end,
                                        "segment_id": speech_seg.segment_id,
                                        "fatal": False,
                                    }
                                    claim_outcome = SegmentClaimOutcome(
                                        segment_id=speech_seg.segment_id,
                                        sequence_start=speech_seg.sequence_start,
                                        sequence_end=speech_seg.sequence_end,
                                        status="permanent_rejection",
                                        events=[safe_err_event],
                                        ack_seq=0,
                                        committed=True,
                                        error_code=err_code,
                                    )
                                    session.record_completed_segment(speech_seg.segment_id, claim_outcome)
                                else:
                                    # Transient failure
                                    claim_outcome = SegmentClaimOutcome(
                                        segment_id=speech_seg.segment_id,
                                        sequence_start=speech_seg.sequence_start,
                                        sequence_end=speech_seg.sequence_end,
                                        status=bridge_res.status,
                                        events=list(bridge_res),
                                        ack_seq=0,
                                        committed=False,
                                        error_code=getattr(bridge_res, "error_code", None),
                                    )

                                if not claim_future.done():
                                    claim_future.set_result(claim_outcome)
                            except Exception as exc:
                                if not claim_future.done():
                                    claim_future.set_exception(exc)
                                raise
                            finally:
                                session.unregister_inflight_claim(speech_seg)

                        if claim_outcome is None:
                            continue

                        # 3. Relay events to client ONLY IF socket lease is still active!
                        if claim_outcome.status == "success":
                            if not session.is_socket_lease_active(socket_lease):
                                logger.info(
                                    f"Socket lease {socket_lease} superseded during/after Bot bridge call. "
                                    f"Committed session outcome for {speech_seg.segment_id}. Closing stale socket."
                                )
                                await websocket.close(code=4409, reason="Socket lease superseded during bridge")
                                break

                            for ev in claim_outcome.events:
                                await websocket.send_json(ev)
                            await websocket.send_json({"type": "ack", "seq": claim_outcome.ack_seq})

                            new_blocks = session.compute_pending_metering_blocks()
                            if new_blocks > 0:
                                settle_ev = await _settle_realtime_slice(session, block_count=new_blocks, is_final=False)
                                if settle_ev:
                                    await websocket.send_json(settle_ev)
                                    if settle_ev.get("type") == "session.error":
                                        explicitly_ended = True
                                        session.end()
                                        _persist_realtime_session(session)
                                        await websocket.close(code=4402, reason="Insufficient balance")
                                        break
                                else:
                                    await websocket.send_json(session.get_telemetry_usage())
                            _persist_realtime_session(session)

                        elif claim_outcome.status == "permanent_rejection":
                            if not session.is_socket_lease_active(socket_lease):
                                logger.info(
                                    f"Socket lease {socket_lease} superseded during permanent rejection. Closing stale socket."
                                )
                                await websocket.close(code=4409, reason="Socket lease superseded during permanent rejection")
                                break

                            for ev in claim_outcome.events:
                                await websocket.send_json(ev)
                            # NO mark_range_processed
                            # NO success ACK

                        else:
                            # BOT_TIMEOUT/5XX/NETWORK/MALFORMED -> NO mark processed -> NO success ACK -> preserve segment across full range
                            session.add_pending_retry_segment(speech_seg)
                            logger.warning(
                                "Transient Bot bridge failure for seq range [%s..%s] session=%s: %s",
                                speech_seg.sequence_start, speech_seg.sequence_end, session_id, bridge_res.error_code
                            )
                            # NO mark_range_processed
                            # NO success ACK
                else:
                    # Ingress buffer accepted chunk; segment boundary not yet reached.
                    # CRITICAL (Section A): Do NOT mark processed as Bot success!
                    session.mark_sequence_buffered(seq)
                    await websocket.send_json({"type": "buffered", "seq": seq})

            elif "text" in message and message["text"]:
                try:
                    ctrl = json.loads(message["text"])
                    msg_type = ctrl.get("type", "")
                    if msg_type == "session.reconnect":
                        client_last_ack = int(ctrl.get("last_ack_seq", 0))
                        recon_info = session.handle_reconnect(client_last_ack, ingress=ingress)
                        await websocket.send_json({"type": "session.reconnected", **recon_info})
                    elif msg_type == "session.control":
                        action = ctrl.get("action", "").lower()
                        if action == "pause":
                            session.pause()
                            await websocket.send_json({"type": "session.state", "state": "paused"})
                        elif action == "resume":
                            session.resume()
                            await websocket.send_json({"type": "session.state", "state": "active"})
                        elif action == "stop":
                            explicitly_ended = True
                            settle_ev = await _settle_realtime_slice(session, block_count=0, is_final=True)
                            if settle_ev:
                                try:
                                    await websocket.send_json(settle_ev)
                                except Exception:
                                    pass
                            session.end()
                            _persist_realtime_session(session)
                            _ACTIVE_INGRESS_BUFFERS.pop(session_id, None)
                            await websocket.send_json({"type": "session.state", "state": "ended", "settled_xu": session.settled_xu})
                            break
                except Exception as e:
                    logger.warning(f"Error handling control message: {e}")

    except WebSocketDisconnect:
        logger.info(f"Session {session_id} WebSocket disconnected.")
        _persist_realtime_session(session)
    except Exception as e:
        logger.error(f"Session {session_id} unexpected error: {e}")
        session.fail(str(e))
        _persist_realtime_session(session)
    finally:
        if explicitly_ended or session.state in (RealtimeSessionState.ENDED, RealtimeSessionState.ERROR):
            if not getattr(session, "_final_settlement_attempted", False):
                await _settle_realtime_slice(session, block_count=0, is_final=True)
            session.end()
            _persist_realtime_session(session)
            _ACTIVE_INGRESS_BUFFERS.pop(session_id, None)
        else:
            if session.is_socket_lease_active(socket_lease):
                logger.info(
                    f"Session {session_id} WebSocket detached (reconnectable). Preserving state ({session.state.value}) and ingress buffer."
                )
            else:
                logger.info(
                    f"Session {session_id} stale socket lease {socket_lease} detached. Active lease {session.current_socket_lease} retained."
                )

"""Private, Web-native Audio Library & Briefing workspace.

The frozen Telegram Bot owns its own provider searches, expiring preview
state, Telegram file IDs, Xu, jobs and media delivery.  This module does not
mirror any of those systems.  It gives a signed Web account a professional
place to organise *its own* Asset Vault audio references and music/SFX briefs,
with deterministic local prompt directions, version history and explicit
copyright safeguards.  No provider, Bot bridge, wallet, PayOS, raw URL fetch,
audio transcode, waveform or generated-media claim exists in this boundary.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import json
import re
import uuid
from typing import Any, Callable

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, StrictInt, StrictStr, field_validator

from copyfast_assets import open_verified_private_asset_stream, private_asset_inline_response, seal_verified_private_file
from copyfast_auth import _record_audit, _request_id, envelope, require_account, require_csrf
from copyfast_db import (
    ensure_copyfast_schema,
    memory_center_enabled,
    music_media_workspace_enabled,
    music_media_workspace_preview_enabled,
    read_transaction,
    transaction,
    utc_now,
)


router = APIRouter(prefix="/api/v1/media-workspace", tags=["Web Audio Library & Briefing"])

COLLECTION_STATES = frozenset({"active", "archived"})
PROMPT_MODES = frozenset({"background", "lyrics", "script", "melody", "custom"})
ITEM_ROLES = frozenset({"music", "sfx", "reference"})
IDEMPOTENCY_PATTERN = re.compile(r"^[A-Za-z0-9._:-]{12,160}$")
UNSAFE_CONTROL_PATTERN = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
SECRET_ASSIGNMENT_PATTERN = re.compile(
    r"\b(?:api[ _-]?(?:key|token)|access[ _-]?token|refresh[ _-]?token|token|"
    r"client[ _-]?secret|aws[ _-]?secret[ _-]?access[ _-]?key|secret(?:[ _-]?(?:key|access[ _-]?key))?|"
    r"password|passphrase|authorization)\b\s*(?:['\"]\s*)?(?:[:=]|\bis\b)\s*(?:['\"]\s*)?"
    r"(?:(?:bearer|basic)\s+)?[A-Za-z0-9_./+=:-]{8,}",
    re.IGNORECASE,
)
BEARER_PATTERN = re.compile(r"\bbearer\s+[A-Za-z0-9._~+/=-]{12,}\b", re.IGNORECASE)
KNOWN_SECRET_PATTERN = re.compile(
    r"(?<![A-Za-z0-9_])(?:(?:sk|pk|rk)[_-][A-Za-z0-9_-]{12,}|"
    r"gh(?:p|o|u|s|r)_[A-Za-z0-9]{12,}|github_pat_[A-Za-z0-9_]{12,}|"
    r"xox(?:b|p|a|r|s)-[A-Za-z0-9-]{12,}|AIza[0-9A-Za-z_-]{20,}|"
    r"(?:AKIA|ASIA)[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,})"
    r"(?![A-Za-z0-9_])",
    re.IGNORECASE,
)
PRIVATE_KEY_PATTERN = re.compile(
    r"-----BEGIN(?: [A-Z0-9]+)? PRIVATE KEY-----|-----BEGIN OPENSSH PRIVATE KEY-----|"
    r"\bssh-(?:rsa|ed25519|ecdsa)\s+[A-Za-z0-9+/]{32,}",
    re.IGNORECASE,
)
CARD_LIKE_PATTERN = re.compile(r"(?<![0-9A-Za-z])[0-9](?:[\s./-]*[0-9]){12,18}(?![0-9A-Za-z])")
OTP_PATTERN = re.compile(
    r"\b(?:otp|cvv|cvc|pin|mã\s*(?:xác\s*(?:minh|thực)|otp)|ma\s*(?:xac\s*(?:minh|thuc)|otp)|"
    r"verification\s+(?:code|token)|one[ -]?time(?:\s+(?:pass(?:word|code)?|code))?)\b",
    re.IGNORECASE,
)
PAYMENT_PROOF_PATTERN = re.compile(
    r"\b(?:tx(?:id|n)?|transaction\s+(?:hash|id|reference|no\.?|number)|"
    r"mã\s*(?:(?:giao\s*)?(?:dịch|gd)|tham\s*chiếu|thanh\s*toán)|ma\s*(?:(?:giao\s*)?(?:dich|gd)|tham\s*chieu|thanh\s*toan)|"
    r"biên\s*lai|bien\s*lai|chứng\s*từ|chung\s*tu|bill|số\s*tài\s*khoản|so\s*tai\s*khoan|stk|"
    r"tài\s*khoản\s*(?:ngân\s*hàng|bank)|tai\s*khoan\s*(?:ngan\s*hang|bank)|bank\s+account|"
    r"account\s+(?:number|no|id)|qr\s*(?:code|thanh\s*toán|thanh\s*toan)?)\b",
    re.IGNORECASE,
)

# Mirrors the frozen Bot's compact semantic guard at bot.py:71307-71329.
# This is deliberately a policy marker, not an artist-name classifier and not
# a claim that the Web performed copyright clearance.
COPYRIGHT_BLOCK_MARKERS = (
    "giống nghệ sĩ", "giống ca sĩ", "giống bài", "như bài", "cover bài", "remix bài",
    "beat giống", "nhạc giống", "giai điệu giống", "style của", "phong cách của",
    "clone giọng", "nhái giọng", "bắt chước giọng", "sound like", "sounds like",
    "in the style of", "voice clone", "clone voice", "copy melody", "cover song",
    "remix song", "artist style", "same melody",
)

# A compact, text-only translation of the Bot's music prompt suggestions.  It
# deliberately contains no model, provider, catalog, URL or delivery setting.
# The first and second halves reproduce the Bot's "first three / next three"
# rotation without carrying forward its Telegram pending state.
MUSIC_PROMPT_COMPOSER_MODES = frozenset({"background", "lyrics", "melody", "script", "custom"})
MUSIC_PROMPT_COMPOSER_LANGUAGES = frozenset({"vi", "en"})
MUSIC_PROMPT_COMPOSER_SETS = frozenset({"primary", "alternate"})
MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION = 500
MUSIC_PROMPT_COMPOSER_MAX_TEXT = 2_400
# Music Directions is intentionally a separate Web-native contract.  These
# opaque IDs are not Bot callback payloads or Bot music-library keywords.  The
# browser can choose one direction, but only the server resolves it to the
# deterministic Composer defaults below.  That keeps the old Bot callback
# surface out of the Web API and prevents an unknown value from falling back
# to a generic sales/default direction.
MUSIC_DIRECTION_PRESET_MAP: dict[str, tuple[str, str, int]] = {
    "commercial_bright": ("background", "primary", 1),
    "cinematic_brand": ("background", "primary", 2),
    "warm_story": ("background", "primary", 3),
    "technology_future": ("background", "alternate", 1),
    "short_viral": ("background", "alternate", 2),
}
MUSIC_DIRECTION_PRESET_IDS = frozenset(MUSIC_DIRECTION_PRESET_MAP)
# The frozen Bot's callback path forwards one of these short values to
# `/music_library`. They are not useful Web briefs, and accepting any raw
# callback form or complete Bot command would blur the boundary between the
# two UIs. The five bare keywords are rejected only when they are the whole
# brief, so ordinary prose is never interpreted as Bot input.
MUSIC_DIRECTION_PRESET_RAW_BOT_INPUT_PATTERN = re.compile(
    r"^\s*(?:suggest_music\|.*|/music_library(?:\s.*)?|(?:cinematic|review|sales|tech|trend))\s*$",
    re.IGNORECASE,
)
# The frozen Bot's SFX picker is a Telegram product-context dispatcher.  These
# opaque Web IDs deliberately describe editorial intent instead of copying the
# Bot's `sfx_quick|context|action` payloads or provider-search keywords.  They
# are resolved only on the server and have no fallback/default behavior.
SFX_CUE_SHEET_PRESET_MAP: dict[str, dict[str, str]] = {
    "motion_transition": {
        "cue_family": "motion",
        "label_vi": "Chuyển động mượt",
        "label_en": "Motion transition",
        "direction_vi": "điểm chuyển cảnh nhẹ, rõ hướng chuyển động",
        "direction_en": "a light transition accent that clarifies motion",
    },
    "interface_confirm": {
        "cue_family": "interface",
        "label_vi": "Xác nhận giao diện",
        "label_en": "Interface confirmation",
        "direction_vi": "phản hồi thao tác gọn, không gây mệt tai",
        "direction_en": "a concise interaction confirmation without listener fatigue",
    },
    "reveal_impact": {
        "cue_family": "impact",
        "label_vi": "Nhấn khi hé lộ",
        "label_en": "Reveal impact",
        "direction_vi": "điểm nhấn vừa phải cho khoảnh khắc hé lộ",
        "direction_en": "a controlled impact accent for a reveal moment",
    },
    "status_signal": {
        "cue_family": "signal",
        "label_vi": "Tín hiệu trạng thái",
        "label_en": "Status signal",
        "direction_vi": "tín hiệu mềm, phân biệt nhưng không chen lấn nội dung",
        "direction_en": "a gentle status signal that does not compete with content",
    },
    "caption_emphasis": {
        "cue_family": "emphasis",
        "label_vi": "Nhấn chú thích / lời kêu gọi",
        "label_en": "Caption / call-to-action emphasis",
        "direction_vi": "nhịp nhấn ngắn để hỗ trợ chú thích hoặc lời kêu gọi",
        "direction_en": "a short emphasis that supports captions or a call to action",
    },
}
SFX_CUE_SHEET_PRESET_IDS = frozenset(SFX_CUE_SHEET_PRESET_MAP)
SFX_CUE_SHEET_FAMILIES = frozenset(item["cue_family"] for item in SFX_CUE_SHEET_PRESET_MAP.values())
SFX_CUE_SHEET_PLACEMENT_IDS = frozenset({"opening", "transition", "closing"})
# Raw callback, command, preview/select or provider-library syntax has no Web
# meaning.  Bare Bot terms are rejected only when they are the whole brief, so
# a legitimate sentence that happens to mention one stays ordinary Web prose.
SFX_CUE_SHEET_RAW_BOT_INPUT_PATTERN = re.compile(
    r"^\s*(?:(?:sfx_quick|music_quick)\|.*|/sfx_library(?:\s.*)?|"
    r"(?:play_sfx|select_sfx|open_sfx_source|license_sfx)\|.*|"
    r"(?:whoosh|click|cinematic(?:\s+hit)?|notification|pop|custom_sfx))\s*$",
    re.IGNORECASE,
)
# The explicit Composer-to-Memory handoff owns its write in this router, but
# remains bounded by the same durable envelope as Memory Center. Do not import
# private Memory router helpers: this handoff stays independent at runtime.
MAX_MEMORY_NOTE_TITLE = 160
MAX_MEMORY_NOTE_CONTENT = 12_000
MAX_MEMORY_NOTES_PER_ACCOUNT = 1_000
MUSIC_PROMPT_COMPOSER_MARKUP_PATTERN = re.compile(
    r"(?:<\s*/?\s*[A-Za-z][^>\r\n]{0,240}>|\[[^\]\r\n]{1,160}\]\([^\)\r\n]{1,480}\)|```|\bon[a-z]+\s*=)",
    re.IGNORECASE,
)
MUSIC_PROMPT_COMPOSER_URL_OR_FILE_PATTERN = re.compile(
    r"(?:\b(?:https?|ftp)://|\bwww\.|\b(?:file|data|javascript|tg):|(?:^|\s)[A-Za-z]:[\\/]|(?:^|\s)/(?:[A-Za-z0-9_.-]+/){1,})",
    re.IGNORECASE,
)
MUSIC_PROMPT_COMPOSER_HANDLE_PATTERN = re.compile(
    r"\b(?:(?:provider|model|engine|bot|telegram|render|job|media|asset|file|output|preview|audio|music)[ _-]*"
    r"(?:id|ref(?:erence)?|token|handle|url|path)|(?:upload|download)[ _-]*(?:id|url|path))\b|(?:^|\s)@[A-Za-z0-9_]{3,}",
    re.IGNORECASE,
)
MUSIC_PROMPT_COMPOSER_COPYRIGHT_MARKERS = COPYRIGHT_BLOCK_MARKERS + (
    "giọng của", "voice of ", "in the voice of", "ca khúc của", "song by ",
    "bài của", "artist's voice", "artist voice", "singer voice",
)

AUDIO_EXTENSIONS = frozenset({".mp3", ".wav", ".m4a", ".ogg"})
AUDIO_CONTENT_TYPES = {
    ".mp3": frozenset({"audio/mpeg"}),
    ".wav": frozenset({"audio/wav", "audio/x-wav"}),
    ".m4a": frozenset({"audio/mp4"}),
    ".ogg": frozenset({"audio/ogg", "application/ogg"}),
}

MAX_COLLECTIONS_PER_STATE = 500
MAX_ITEMS_PER_COLLECTION = 250
MAX_ITEMS_PER_ACCOUNT = 3_000
MAX_VERSIONS_PER_COLLECTION = 100
MAX_LIST_LIMIT = 100
MAX_EVENT_LIMIT = 50
MAX_TITLE = 180
MAX_DESCRIPTION = 6_000
MAX_BRIEF = 6_000
MAX_CONTEXT = 160
MAX_RIGHTS_NOTE = 800
MAX_TAGS = 16
MAX_TAG_LENGTH = 48
MAX_ATTRIBUTION = 500
MAX_ITEM_LABEL = 180
MAX_DECLARED_DURATION_SECONDS = 7_200
IDEMPOTENCY_RETENTION = timedelta(hours=24)
MAX_IDEMPOTENCY_RECORDS_PER_ACCOUNT = 1_024


def _require_enabled() -> None:
    if not music_media_workspace_enabled():
        raise HTTPException(
            status_code=503,
            detail="Audio Library & Briefing đang tạm dừng để bảo trì. WEBAPP_MUSIC_MEDIA_WORKSPACE_ENABLED chưa được bật.",
        )


def _require_preview_enabled() -> None:
    if not music_media_workspace_preview_enabled():
        raise HTTPException(
            status_code=503,
            detail="Preview audio riêng tư đang tạm dừng. WEBAPP_MEDIA_WORKSPACE_PREVIEW_ENABLED chưa được bật.",
        )


def _uuid(value: Any, *, label: str) -> str:
    try:
        return str(uuid.UUID(str(value)))
    except (TypeError, ValueError, AttributeError) as exc:
        raise HTTPException(status_code=422, detail=f"{label} không hợp lệ") from exc


def _optional_uuid(value: Any, *, label: str) -> str | None:
    raw = str(value or "").strip()
    return _uuid(raw, label=label) if raw else None


def _idempotency_key(value: Any) -> str:
    key = str(value or "").strip()
    if not IDEMPOTENCY_PATTERN.fullmatch(key):
        raise HTTPException(status_code=422, detail="Idempotency key không hợp lệ")
    return key


def _sensitive_text(value: str) -> bool:
    return bool(
        SECRET_ASSIGNMENT_PATTERN.search(value)
        or BEARER_PATTERN.search(value)
        or KNOWN_SECRET_PATTERN.search(value)
        or PRIVATE_KEY_PATTERN.search(value)
        or CARD_LIKE_PATTERN.search(value)
        or OTP_PATTERN.search(value)
        or PAYMENT_PROOF_PATTERN.search(value)
    )


def _single_line(value: Any, *, label: str, minimum: int, maximum: int, allow_empty: bool = False) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    if UNSAFE_CONTROL_PATTERN.search(text) or len(text) > maximum or (not allow_empty and len(text) < minimum):
        if allow_empty:
            raise ValueError(f"{label} tối đa {maximum} ký tự hợp lệ")
        raise ValueError(f"{label} cần từ {minimum} đến {maximum} ký tự hợp lệ")
    if text and _sensitive_text(text):
        raise ValueError(f"{label} không nhận secret, token, mã xác thực, dữ liệu thẻ hoặc chứng từ thanh toán")
    return text


def _content(value: Any, *, label: str, maximum: int, allow_empty: bool = False) -> str:
    text = str(value or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    if UNSAFE_CONTROL_PATTERN.search(text) or len(text) > maximum or (not allow_empty and not text):
        if allow_empty:
            raise ValueError(f"{label} tối đa {maximum:,} ký tự hợp lệ".replace(",", "."))
        raise ValueError(f"{label} cần từ 1 đến {maximum:,} ký tự hợp lệ".replace(",", "."))
    if text and _sensitive_text(text):
        raise ValueError(f"{label} không nhận secret, token, mã xác thực, dữ liệu thẻ hoặc chứng từ thanh toán")
    return text


def _tags(value: Any) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list):
        raise ValueError("Tags phải là một danh sách")
    values: list[str] = []
    seen: set[str] = set()
    for item in value:
        tag = _single_line(item, label="Tag", minimum=1, maximum=MAX_TAG_LENGTH)
        fingerprint = tag.casefold()
        if fingerprint not in seen:
            seen.add(fingerprint)
            values.append(tag)
    if len(values) > MAX_TAGS:
        raise ValueError(f"Tối đa {MAX_TAGS} tags")
    return values


def _decode_tags(value: Any) -> list[str]:
    try:
        parsed = json.loads(str(value or "[]"))
    except (TypeError, ValueError, json.JSONDecodeError):
        return []
    return [str(item) for item in parsed if isinstance(item, str)][:MAX_TAGS] if isinstance(parsed, list) else []


def _safe_filter(value: Any, *, label: str, maximum: int = 100) -> str:
    return _single_line(value, label=label, minimum=0, maximum=maximum, allow_empty=True)


def _escaped_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _copyright_marker(*parts: str) -> str:
    normalized = re.sub(r"\s+", " ", "\n".join(str(part or "") for part in parts)).strip().lower()[:12_000]
    for marker in COPYRIGHT_BLOCK_MARKERS:
        if marker in normalized:
            return marker
    return ""


def _fingerprint(payload: dict[str, Any]) -> str:
    material = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(material).hexdigest()


def _hash(value: str) -> str:
    return hashlib.sha256(str(value).encode("utf-8")).hexdigest()


def _idempotency_cutoff() -> str:
    return (datetime.now(timezone.utc) - IDEMPOTENCY_RETENTION).isoformat(timespec="seconds")


def _receipt_safe(response: dict[str, Any]) -> dict[str, Any]:
    """Return a replay receipt without storing creative/private free text.

    A caller receives the normal mutation envelope during its first request,
    but an idempotency replay only needs the durable identifiers, revision and
    state needed for the UI to re-hydrate its owner-scoped projection.  Keeping
    collection content in ``web_idempotency`` would create a second, less
    constrained copy of a user's brief and contradict this module's storage
    boundary.
    """
    try:
        receipt = json.loads(json.dumps(response, ensure_ascii=False))
    except (TypeError, ValueError, json.JSONDecodeError):
        return envelope(
            False,
            "Không thể tạo receipt thao tác Audio Library an toàn.",
            status_name="guarded",
            error_code="WEB_MEDIA_RECEIPT_INVALID",
        )
    if not isinstance(receipt, dict):
        return envelope(
            False,
            "Không thể tạo receipt thao tác Audio Library an toàn.",
            status_name="guarded",
            error_code="WEB_MEDIA_RECEIPT_INVALID",
        )
    data = receipt.get("data")
    if isinstance(data, dict):
        collection = data.get("collection")
        if isinstance(collection, dict):
            # These fields are rendered only from the primary collection row
            # after signed owner hydration.  Neither a brief nor a rights note
            # belongs in a generic mutation receipt that is retained for 24h.
            for field in ("description", "creative_brief", "rights_note", "description_excerpt", "brief_excerpt"):
                collection.pop(field, None)
        # The current item mutations return identifiers only, but keep this
        # defensive scrubber narrow and explicit if a future response exposes
        # an item projection.
        item = data.get("item")
        if isinstance(item, dict):
            for field in ("title_override", "attribution", "license_note"):
                item.pop(field, None)
        note = data.get("note")
        if isinstance(note, dict):
            # The short-lived generic idempotency table is not a second copy
            # of a Music Prompt Composer description or selected direction.
            # The signed owner can hydrate the actual note from Memory Center.
            data["note"] = {
                "id": str(note.get("id") or ""),
                "revision": int(note.get("revision") or 0),
                "state": str(note.get("state") or ""),
                "category": str(note.get("category") or ""),
                "priority": str(note.get("priority") or ""),
            }
    return receipt


def _idempotent(
    scope: str,
    account_id: str,
    key: str,
    request_fingerprint: str,
    operation: Callable[[Any], dict[str, Any]],
) -> dict[str, Any]:
    """Persist successful mutation receipts only, without raw creative text."""
    ensure_copyfast_schema()
    with transaction() as conn:
        conn.execute(
            "DELETE FROM web_idempotency WHERE scope LIKE ? AND created_at < ?",
            ("web-media-workspace:%", _idempotency_cutoff()),
        )
        existing = conn.execute(
            "SELECT response_json, request_fingerprint FROM web_idempotency WHERE scope=? AND key=?",
            (scope, key),
        ).fetchone()
        if existing:
            stored = str(existing[1] or "")
            if not stored or not hmac.compare_digest(stored, request_fingerprint):
                raise HTTPException(status_code=409, detail="Idempotency key đã được dùng cho yêu cầu khác")
            try:
                response = json.loads(str(existing[0]))
            except (TypeError, ValueError, json.JSONDecodeError) as exc:
                raise HTTPException(status_code=409, detail="Receipt Audio Library không hợp lệ") from exc
            if not isinstance(response, dict):
                raise HTTPException(status_code=409, detail="Receipt Audio Library không hợp lệ")
            return response
        receipt_count = conn.execute(
            "SELECT COUNT(*) FROM web_idempotency WHERE scope LIKE ?",
            (f"web-media-workspace:{account_id}:%",),
        ).fetchone()
        if int(receipt_count[0] or 0) >= MAX_IDEMPOTENCY_RECORDS_PER_ACCOUNT:
            return envelope(
                False,
                "Kho receipt thao tác tạm thời đang đầy. Vui lòng thử lại sau khi các receipt cũ hết hạn.",
                status_name="guarded",
                error_code="WEB_MEDIA_IDEMPOTENCY_LIMIT",
            )
        response = operation(conn)
        if response.get("ok") is True:
            receipt = _receipt_safe(response)
            if receipt.get("ok") is not True:
                raise HTTPException(status_code=409, detail="Không thể lưu receipt Audio Library an toàn")
            conn.execute(
                """INSERT INTO web_idempotency (scope, key, response_json, request_fingerprint, created_at)
                   VALUES (?, ?, ?, ?, ?)""",
                (scope, key, json.dumps(receipt, ensure_ascii=False, separators=(",", ":")), request_fingerprint, utc_now()),
            )
            # First success and a later replay must have the same safe
            # envelope.  The client re-hydrates the owner-scoped collection
            # when it needs content, rather than treating a mutation receipt
            # as another private content store.
            response = receipt
    return response


def _collection_row(conn: Any, *, collection_id: str, account_id: str) -> tuple[Any, ...] | None:
    return conn.execute(
        """SELECT id, project_id, title, description, creative_brief, prompt_mode, use_context, tags_json,
                  rights_note, policy_marker, state, revision, created_at, updated_at, archived_at
           FROM web_media_collections WHERE id=? AND account_id=?""",
        (collection_id, account_id),
    ).fetchone()


def _collection_not_found() -> dict[str, Any]:
    return envelope(
        False,
        "Không tìm thấy collection thuộc Web account hiện tại.",
        status_name="guarded",
        error_code="WEB_MEDIA_COLLECTION_NOT_FOUND",
    )


def _collection_public(row: tuple[Any, ...], *, include_content: bool = False) -> dict[str, Any]:
    marker = str(row[9] or "")
    value = {
        "id": str(row[0]),
        "project_id": str(row[1]) if row[1] else None,
        "title": str(row[2]),
        "description_excerpt": _excerpt(row[3]),
        "brief_excerpt": _excerpt(row[4]),
        "prompt_mode": str(row[5]),
        "use_context": str(row[6]),
        "tags": _decode_tags(row[7]),
        "policy": {"status": "guarded" if marker else "clear", "marker": marker or None},
        "state": str(row[10]),
        "revision": int(row[11]),
        "created_at": str(row[12]),
        "updated_at": str(row[13]),
        "archived_at": str(row[14]) if row[14] else None,
        "execution": "authoring_only",
    }
    if include_content:
        value.update({
            "description": str(row[3]),
            "creative_brief": str(row[4]),
            "rights_note": str(row[8]),
        })
    return value


def _excerpt(value: Any, *, limit: int = 260) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    return text if len(text) <= limit else f"{text[: max(1, limit - 1)].rstrip()}…"


def _snapshot_from_payload(payload: "CollectionPayload", *, state: str = "active", marker: str = "") -> dict[str, Any]:
    return {
        "title": payload.title,
        "description": payload.description,
        "creative_brief": payload.creative_brief,
        "prompt_mode": payload.prompt_mode,
        "use_context": payload.use_context,
        "tags": list(payload.tags),
        "rights_note": payload.rights_note,
        "project_id": payload.project_id or None,
        "policy_marker": marker,
        "state": state,
    }


def _snapshot_from_row(row: tuple[Any, ...], *, state: str | None = None) -> dict[str, Any]:
    return {
        "title": str(row[2]),
        "description": str(row[3]),
        "creative_brief": str(row[4]),
        "prompt_mode": str(row[5]),
        "use_context": str(row[6]),
        "tags": _decode_tags(row[7]),
        "rights_note": str(row[8]),
        "project_id": str(row[1]) if row[1] else None,
        "policy_marker": str(row[9] or ""),
        "state": state or str(row[10]),
    }


def _insert_version(conn: Any, *, collection_id: str, account_id: str, revision: int, snapshot: dict[str, Any], created_at: str) -> None:
    conn.execute(
        """INSERT INTO web_media_collection_versions
           (id, collection_id, account_id, revision, snapshot_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (str(uuid.uuid4()), collection_id, account_id, revision, json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")), created_at),
    )


def _can_add_version(conn: Any, *, collection_id: str, account_id: str) -> bool:
    row = conn.execute(
        "SELECT COUNT(*) FROM web_media_collection_versions WHERE collection_id=? AND account_id=?",
        (collection_id, account_id),
    ).fetchone()
    return int(row[0] or 0) < MAX_VERSIONS_PER_COLLECTION


def _version_limit() -> dict[str, Any]:
    return envelope(
        False,
        "Collection đã đạt giới hạn lịch sử phiên bản. Hãy archive collection cũ hoặc liên hệ hỗ trợ trước khi tiếp tục thay đổi metadata.",
        status_name="guarded",
        error_code="WEB_MEDIA_VERSION_LIMIT",
    )


def _event(conn: Any, *, account_id: str, collection_id: str, action: str, revision: int) -> None:
    conn.execute(
        """INSERT INTO web_media_events (id, account_id, collection_id, action, revision, created_at)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (str(uuid.uuid4()), account_id, collection_id, action, revision, utc_now()),
    )


def _audit(conn: Any, *, request: Request, account: dict, action: str, target: str, detail: str) -> None:
    _record_audit(
        conn,
        account_id=str(account["id"]),
        canonical_user_id=None,
        action=action,
        request_id=_request_id(request),
        target=target,
        detail=detail[:320],
    )


def _ensure_project_scope(conn: Any, *, project_id: str | None, account_id: str) -> None:
    if not project_id:
        return
    row = conn.execute(
        "SELECT id FROM web_projects WHERE id=? AND account_id=? AND state='active'",
        (project_id, account_id),
    ).fetchone()
    if not row:
        raise HTTPException(status_code=422, detail="Project liên kết không hợp lệ hoặc không còn hoạt động")


def _is_audio_asset(extension: Any, content_type: Any) -> bool:
    normalized_extension = str(extension or "").strip().lower()
    normalized_type = str(content_type or "").strip().lower()
    return normalized_extension in AUDIO_EXTENSIONS and normalized_type in AUDIO_CONTENT_TYPES.get(normalized_extension, frozenset())


def _audio_asset_row(conn: Any, *, asset_id: str, account_id: str) -> tuple[Any, ...] | None:
    row = conn.execute(
        """SELECT id, project_id, display_name, original_filename, extension, content_type, byte_size,
                  state, created_at, updated_at, archived_at
           FROM web_asset_files WHERE id=? AND account_id=?""",
        (asset_id, account_id),
    ).fetchone()
    if not row or str(row[7]) != "active" or not _is_audio_asset(row[4], row[5]):
        return None
    return row


def _audio_asset_public(row: tuple[Any, ...]) -> dict[str, Any]:
    return {
        "id": str(row[0]),
        "project_id": str(row[1]) if row[1] else None,
        "display_name": str(row[2]),
        "original_filename": str(row[3]),
        "extension": str(row[4]),
        "content_type": str(row[5]),
        "byte_size": int(row[6]),
        "state": str(row[7]),
        "created_at": str(row[8]),
        "updated_at": str(row[9]),
        "archived_at": str(row[10]) if row[10] else None,
        # Existing Asset Vault download remains the only private delivery
        # route.  This module deliberately never emits a storage path/URL.
        "download_available": str(row[7]) == "active",
    }


def _library_item_public(row: tuple[Any, ...]) -> dict[str, Any]:
    """Project one attached audio reference for the private Music/SFX library.

    This intentionally has a narrower shape than ``_item_public``.  The
    library is a navigation view over active Web-native collections, not an
    Asset Vault delivery endpoint: it never exposes an asset/item identifier,
    source filename, content type, storage descriptor, URL or preview handle.
    A signed owner can open the containing collection when they need to manage
    its attachment through the existing owner-scoped workflow.
    """

    # Asset Vault display names may be derived from an uploaded source file
    # when the customer omitted a label.  Keep this library projection free
    # of that source-derived metadata: an unset custom reference title gets a
    # neutral label instead.
    title = _excerpt(row[3], limit=MAX_ITEM_LABEL)
    return {
        "collection_id": str(row[0]),
        "collection_title": _excerpt(row[1], limit=MAX_TITLE),
        "role": str(row[2]),
        "reference_title": title or "Audio reference",
        "tags": _decode_tags(row[4]),
        "favorite": bool(row[5]),
        "user_declared_duration_seconds": int(row[6]) if row[6] is not None else None,
        "updated_at": str(row[7]),
        "collection_updated_at": str(row[8]),
    }


def _library_read_boundaries() -> dict[str, Any]:
    """Explicitly document the no-side-effect boundary for library reads."""

    return {
        "execution": "web_native_media_library_read_only",
        "library_persisted": False,
        "collection_mutated": False,
        "input_persisted": False,
        "source_audio_inspected": False,
        "provider_called": False,
        "catalog_searched": False,
        "player_opened": False,
        "preview_created": False,
        "audio_created": False,
        "output_created": False,
        "job_created": False,
        "wallet_mutated": False,
        "payment_started": False,
        "asset_saved": False,
        "delivery_created": False,
        "bot_called": False,
        "telegram_called": False,
        "rights_verified": False,
        "release_approved": False,
    }


def _audio_asset_not_found() -> dict[str, Any]:
    return envelope(
        False,
        "Chỉ tệp audio active thuộc Asset Vault của bạn mới có thể được gắn vào collection.",
        status_name="guarded",
        error_code="WEB_MEDIA_AUDIO_ASSET_NOT_FOUND",
    )


def _previewable_item_asset_row(
    conn: Any,
    *,
    collection_id: str,
    item_id: str,
    account_id: str,
) -> tuple[Any, ...] | None:
    """Return only an active, attached, owner-scoped audio blob projection.

    The Bot's media-preview indexes and selected-media state never enter this
    query.  An archived collection, detached item, foreign item, non-audio
    asset or inactive Asset Vault record has the same non-enumerating result.
    """

    row = conn.execute(
        """SELECT i.id, a.id, a.original_filename, a.extension, a.content_type,
                  a.byte_size, a.sha256, a.storage_key
           FROM web_media_items AS i
           JOIN web_media_collections AS c
             ON c.id=i.collection_id AND c.account_id=i.account_id
           JOIN web_asset_files AS a
             ON a.id=i.asset_id AND a.account_id=i.account_id
           WHERE i.id=? AND i.collection_id=? AND i.account_id=?
             AND c.state='active' AND a.state='active'
           LIMIT 1""",
        (item_id, collection_id, account_id),
    ).fetchone()
    if not row or not _is_audio_asset(row[3], row[4]):
        return None
    return row


def _item_public(row: tuple[Any, ...]) -> dict[str, Any]:
    # Fields 0-8 belong to the Web-native relation. Fields 9+ are a strictly
    # projected Asset Vault row; no storage key, digest or private path joins.
    asset_available = bool(row[9]) and str(row[16] or "") == "active" and _is_audio_asset(row[13], row[14])
    asset = None
    if row[9]:
        asset = {
            "id": str(row[9]),
            "project_id": str(row[10]) if row[10] else None,
            "display_name": str(row[11] or ""),
            "original_filename": str(row[12] or ""),
            "extension": str(row[13] or ""),
            "content_type": str(row[14] or ""),
            "byte_size": int(row[15] or 0),
            "state": str(row[16] or "unavailable"),
            "download_available": asset_available,
        }
    return {
        "id": str(row[0]),
        "asset_id": str(row[1]),
        "role": str(row[2]),
        "title_override": str(row[3]),
        "attribution": str(row[4]),
        "license_note": str(row[5]),
        "tags": _decode_tags(row[6]),
        "favorite": bool(row[7]),
        "user_declared_duration_seconds": int(row[8]) if row[8] is not None else None,
        "created_at": str(row[17]),
        "updated_at": str(row[18]),
        "asset": asset,
        "delivery": "asset_vault_attachment_only" if asset_available else "guarded",
    }


def _collection_detail(conn: Any, *, collection_id: str, account_id: str) -> dict[str, Any] | None:
    collection = _collection_row(conn, collection_id=collection_id, account_id=account_id)
    if not collection:
        return None
    versions = conn.execute(
        """SELECT revision, snapshot_json, created_at
           FROM web_media_collection_versions WHERE collection_id=? AND account_id=?
           ORDER BY revision DESC LIMIT 100""",
        (collection_id, account_id),
    ).fetchall()
    items = conn.execute(
        """SELECT i.id, i.asset_id, i.role, i.title_override, i.attribution, i.license_note, i.tags_json,
                  i.favorite, i.user_declared_duration_seconds,
                  a.id, a.project_id, a.display_name, a.original_filename, a.extension, a.content_type,
                  a.byte_size, a.state, i.created_at, i.updated_at
           FROM web_media_items AS i
           LEFT JOIN web_asset_files AS a ON a.id=i.asset_id AND a.account_id=i.account_id
           WHERE i.collection_id=? AND i.account_id=?
           ORDER BY i.favorite DESC, i.updated_at DESC, i.id DESC LIMIT ?""",
        (collection_id, account_id, MAX_ITEMS_PER_COLLECTION),
    ).fetchall()
    public_versions: list[dict[str, Any]] = []
    for row in versions:
        try:
            snapshot = json.loads(str(row[1] or "{}"))
        except (TypeError, ValueError, json.JSONDecodeError):
            snapshot = {}
        if not isinstance(snapshot, dict):
            snapshot = {}
        public_versions.append({
            "revision": int(row[0]),
            "title": str(snapshot.get("title") or "Collection"),
            "prompt_mode": str(snapshot.get("prompt_mode") or "background"),
            "state": str(snapshot.get("state") or "active"),
            "tags": _decode_tags(json.dumps(snapshot.get("tags") if isinstance(snapshot.get("tags"), list) else [])),
            "brief_excerpt": _excerpt(snapshot.get("creative_brief")),
            "created_at": str(row[2]),
        })
    return {
        "collection": _collection_public(collection, include_content=True),
        "versions": public_versions,
        "items": [_item_public(row) for row in items],
        "item_limit": MAX_ITEMS_PER_COLLECTION,
        "item_count": len(items),
    }


def _summary_data(conn: Any, *, account_id: str) -> dict[str, Any]:
    state_rows = conn.execute(
        "SELECT state, COUNT(*) FROM web_media_collections WHERE account_id=? GROUP BY state",
        (account_id,),
    ).fetchall()
    states = {str(state): int(count) for state, count in state_rows}
    item_rows = conn.execute(
        "SELECT COUNT(*), COALESCE(SUM(CASE WHEN favorite=1 THEN 1 ELSE 0 END), 0) FROM web_media_items WHERE account_id=?",
        (account_id,),
    ).fetchone()
    latest = conn.execute(
        "SELECT updated_at FROM web_media_collections WHERE account_id=? ORDER BY updated_at DESC, id DESC LIMIT 1",
        (account_id,),
    ).fetchone()
    return {
        "collections": {
            "active": states.get("active", 0),
            "archived": states.get("archived", 0),
            "total": sum(states.values()),
            "limit_per_state": MAX_COLLECTIONS_PER_STATE,
        },
        "items": {
            "total": int(item_rows[0] or 0) if item_rows else 0,
            "favorites": int(item_rows[1] or 0) if item_rows else 0,
            "account_limit": MAX_ITEMS_PER_ACCOUNT,
            "collection_limit": MAX_ITEMS_PER_COLLECTION,
        },
        "latest_updated_at": str(latest[0]) if latest and latest[0] else None,
        "execution": {
            "authoring": "ready",
            "provider_library": "guarded",
            "generation": "guarded",
            "delivery": "asset_vault_attachment_only",
        },
    }


class CollectionPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=3, max_length=MAX_TITLE)
    description: str = Field(default="", max_length=MAX_DESCRIPTION)
    creative_brief: str = Field(default="", max_length=MAX_BRIEF)
    prompt_mode: str = Field(default="background", max_length=24)
    use_context: str = Field(default="general", max_length=MAX_CONTEXT)
    tags: list[str] = Field(default_factory=list, max_length=MAX_TAGS)
    rights_note: str = Field(default="Tôi xác nhận có quyền sử dụng các tệp và brief trong collection này.", min_length=2, max_length=MAX_RIGHTS_NOTE)
    project_id: str = Field(default="", max_length=64)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        return _single_line(value, label="Tên collection", minimum=3, maximum=MAX_TITLE)

    @field_validator("description", "creative_brief")
    @classmethod
    def validate_content(cls, value: str, info: Any) -> str:
        label = "Mô tả" if str(info.field_name) == "description" else "Music brief"
        return _content(value, label=label, maximum=MAX_DESCRIPTION if label == "Mô tả" else MAX_BRIEF, allow_empty=True)

    @field_validator("use_context")
    @classmethod
    def validate_context(cls, value: str) -> str:
        return _single_line(value, label="Ngữ cảnh sử dụng", minimum=0, maximum=MAX_CONTEXT, allow_empty=True) or "general"

    @field_validator("prompt_mode")
    @classmethod
    def validate_mode(cls, value: str) -> str:
        mode = _single_line(value, label="Chế độ brief", minimum=3, maximum=24).lower()
        if mode not in PROMPT_MODES:
            raise ValueError("Chế độ brief không hợp lệ")
        return mode

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, value: list[str]) -> list[str]:
        return _tags(value)

    @field_validator("rights_note")
    @classmethod
    def validate_rights_note(cls, value: str) -> str:
        return _single_line(value, label="Ghi chú quyền sử dụng", minimum=2, maximum=MAX_RIGHTS_NOTE)

    @field_validator("project_id")
    @classmethod
    def validate_project_id(cls, value: str) -> str:
        return _optional_uuid(value, label="Project ID") or ""


class CollectionCreateRequest(CollectionPayload):
    idempotency_key: str = Field(min_length=12, max_length=160)


class CollectionUpdateRequest(CollectionPayload):
    expected_revision: int = Field(ge=1, le=1_000_000)
    idempotency_key: str = Field(min_length=12, max_length=160)


class RevisionMutationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_revision: int = Field(ge=1, le=1_000_000)
    idempotency_key: str = Field(min_length=12, max_length=160)


class DuplicateRequest(RevisionMutationRequest):
    title: str = Field(default="", max_length=MAX_TITLE)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        return _single_line(value, label="Tên bản sao", minimum=0, maximum=MAX_TITLE, allow_empty=True)


class RestoreVersionRequest(RevisionMutationRequest):
    revision: int = Field(ge=1, le=1_000_000)


class ComposeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_revision: int = Field(ge=1, le=1_000_000)


class CollectionReviewPackRequest(BaseModel):
    """Read-like request for a deterministic, non-persistent review pack.

    The server already owns the collection brief, policy marker and attached
    reference metadata.  The browser therefore supplies only the revision it
    currently sees; it cannot smuggle a new brief, a Bot callback, a source
    URL, a provider selection or a faux approval into this endpoint.
    """

    model_config = ConfigDict(extra="forbid")

    expected_revision: StrictInt = Field(ge=1, le=1_000_000)


class MediaItemPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: str = Field(default="music", max_length=24)
    title_override: str = Field(default="", max_length=MAX_ITEM_LABEL)
    attribution: str = Field(default="", max_length=MAX_ATTRIBUTION)
    license_note: str = Field(default="Tôi chịu trách nhiệm kiểm tra license và quyền thương mại trước khi đăng.", min_length=2, max_length=MAX_RIGHTS_NOTE)
    tags: list[str] = Field(default_factory=list, max_length=MAX_TAGS)
    favorite: bool = False
    user_declared_duration_seconds: int | None = Field(default=None, ge=1, le=MAX_DECLARED_DURATION_SECONDS)

    @field_validator("role")
    @classmethod
    def validate_role(cls, value: str) -> str:
        role = _single_line(value, label="Vai trò audio", minimum=3, maximum=24).lower()
        if role not in ITEM_ROLES:
            raise ValueError("Vai trò audio không hợp lệ")
        return role

    @field_validator("title_override", "attribution")
    @classmethod
    def validate_item_single_line(cls, value: str, info: Any) -> str:
        maximum = MAX_ITEM_LABEL if str(info.field_name) == "title_override" else MAX_ATTRIBUTION
        label = "Tên hiển thị" if str(info.field_name) == "title_override" else "Attribution"
        return _single_line(value, label=label, minimum=0, maximum=maximum, allow_empty=True)

    @field_validator("license_note")
    @classmethod
    def validate_license_note(cls, value: str) -> str:
        return _single_line(value, label="Ghi chú license", minimum=2, maximum=MAX_RIGHTS_NOTE)

    @field_validator("tags")
    @classmethod
    def validate_item_tags(cls, value: list[str]) -> list[str]:
        return _tags(value)


class AttachMediaItemRequest(MediaItemPayload):
    asset_id: str = Field(min_length=36, max_length=64)
    expected_revision: int = Field(ge=1, le=1_000_000)
    idempotency_key: str = Field(min_length=12, max_length=160)

    @field_validator("asset_id")
    @classmethod
    def validate_asset_id(cls, value: str) -> str:
        return _uuid(value, label="Asset Vault ID")


class UpdateMediaItemRequest(MediaItemPayload):
    expected_revision: int = Field(ge=1, le=1_000_000)
    idempotency_key: str = Field(min_length=12, max_length=160)


class DetachMediaItemRequest(RevisionMutationRequest):
    confirm: bool

    @field_validator("confirm")
    @classmethod
    def validate_confirm(cls, value: bool) -> bool:
        if value is not True:
            raise ValueError("Cần xác nhận gỡ audio khỏi collection")
        return value


def _policy_guard(snapshot: dict[str, Any]) -> dict[str, Any] | None:
    marker = str(snapshot.get("policy_marker") or "")
    if not marker:
        return None
    return envelope(
        False,
        "Music brief có dấu hiệu yêu cầu mô phỏng nghệ sĩ/bài hát/giọng. Hãy mô tả mood, tempo, nhạc cụ, bối cảnh và cảm xúc thay vì nêu tác phẩm hoặc nghệ sĩ cụ thể.",
        data={"policy": {"status": "guarded", "marker": marker}, "execution": "not_started"},
        status_name="guarded",
        error_code="WEB_MEDIA_COPYRIGHT_GUARD",
    )


def _payload_policy_marker(payload: CollectionPayload) -> str:
    return _copyright_marker(payload.title, payload.description, payload.creative_brief, payload.use_context)


def _insert_collection(conn: Any, *, collection_id: str, account_id: str, snapshot: dict[str, Any], revision: int, now: str) -> None:
    conn.execute(
        """INSERT INTO web_media_collections
           (id, account_id, project_id, title, description, creative_brief, prompt_mode, use_context, tags_json,
            rights_note, policy_marker, state, revision, created_at, updated_at, archived_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)""",
        (
            collection_id, account_id, snapshot.get("project_id"), snapshot["title"], snapshot["description"],
            snapshot["creative_brief"], snapshot["prompt_mode"], snapshot["use_context"],
            json.dumps(snapshot["tags"], ensure_ascii=False, separators=(",", ":")), snapshot["rights_note"],
            snapshot.get("policy_marker") or "", snapshot["state"], revision, now, now,
        ),
    )


def _write_collection_update(conn: Any, *, collection_id: str, account_id: str, snapshot: dict[str, Any], revision: int, now: str, archived_at: str | None) -> None:
    conn.execute(
        """UPDATE web_media_collections
           SET project_id=?, title=?, description=?, creative_brief=?, prompt_mode=?, use_context=?, tags_json=?,
               rights_note=?, policy_marker=?, state=?, revision=?, updated_at=?, archived_at=?
           WHERE id=? AND account_id=?""",
        (
            snapshot.get("project_id"), snapshot["title"], snapshot["description"], snapshot["creative_brief"],
            snapshot["prompt_mode"], snapshot["use_context"], json.dumps(snapshot["tags"], ensure_ascii=False, separators=(",", ":")),
            snapshot["rights_note"], snapshot.get("policy_marker") or "", snapshot["state"], revision, now,
            archived_at, collection_id, account_id,
        ),
    )


def _revision_conflict() -> dict[str, Any]:
    return envelope(
        False,
        "Collection đã thay đổi ở phiên khác. Hãy làm mới trước khi tiếp tục.",
        status_name="guarded",
        error_code="WEB_MEDIA_REVISION_CONFLICT",
    )


def _composer_directions(snapshot: dict[str, Any]) -> list[dict[str, str]]:
    """Build deterministic brief directions only; this never creates audio."""
    brief = re.sub(r"\s+", " ", str(snapshot.get("creative_brief") or "")).strip()
    context = re.sub(r"\s+", " ", str(snapshot.get("use_context") or "general")).strip() or "general"
    mode = str(snapshot.get("prompt_mode") or "background")
    mode_label = {
        "background": "nhạc nền không lời", "lyrics": "bài hát có lời nguyên gốc", "script": "hướng lời/kịch bản nhạc",
        "melody": "hướng giai điệu nguyên gốc", "custom": "brief âm nhạc tùy chỉnh",
    }.get(mode, "brief âm nhạc")
    base = brief or "nội dung sáng tạo của collection này"
    directions = (
        ("Hướng 01 · rõ mục tiêu", "Cân bằng, dễ dùng cho sản phẩm/nội dung", "clean, balanced, voice-over friendly"),
        ("Hướng 02 · nhịp nổi bật", "Tập trung hook, nhịp và điểm nhớ", "confident hook, focused rhythm, concise structure"),
        ("Hướng 03 · cảm xúc riêng", "Tạo khoảng thở và dấu ấn thẩm mỹ", "textural, spacious, distinctive emotional arc"),
    )
    output: list[dict[str, str]] = []
    for title, intent, texture in directions:
        prompt = (
            f"Original {mode_label} for {context}. Brief: {base}. "
            f"Direction: {texture}. Describe mood, tempo, instrumentation, duration and scene fit. "
            "Use an original composition; do not imitate a named artist, song, melody or voice."
        )
        output.append({"title": title, "intent": intent, "prompt": prompt[:2_400]})
    return output


COLLECTION_REVIEW_PACK_SECTION_IDS = (
    "brief_originality",
    "reference_metadata",
    "mix_accessibility",
    "release_handoff",
)


def _collection_review_pack_boundary() -> dict[str, bool | str]:
    """State the exact no-execution boundary of the collection review pack.

    This is a deterministic, owner-scoped inspection of already stored Web
    metadata.  It is deliberately not a player, license clearance, provider
    quote, job, delivery or Bot compatibility layer.  Keeping every boundary
    literal lets the Portal reject a malformed response rather than presenting
    a planning receipt as a completed audio operation.
    """

    return {
        "execution": "web_native_collection_review_only",
        "collection_mutated": False,
        "review_pack_persisted": False,
        "approval_recorded": False,
        "input_persisted": False,
        "source_audio_inspected": False,
        "source_video_inspected": False,
        "provider_called": False,
        "catalog_searched": False,
        "player_opened": False,
        "preview_created": False,
        "audio_created": False,
        "output_created": False,
        "job_created": False,
        "wallet_mutated": False,
        "payment_started": False,
        "asset_saved": False,
        "delivery_created": False,
        "bot_called": False,
        "telegram_called": False,
        "rights_verified": False,
        "release_approved": False,
    }


def _collection_review_pack_guard(*, message: str, error_code: str) -> dict[str, Any]:
    """Return a bounded guard with no source/rights text echoed back."""

    return envelope(
        False,
        message,
        data=_collection_review_pack_boundary(),
        status_name="guarded",
        error_code=error_code,
    )


def _collection_review_reference_summary(
    conn: Any,
    *,
    collection_id: str,
    account_id: str,
    rights_note_declared: bool,
) -> dict[str, int | bool]:
    """Return only counts/flags for an owner's attached references.

    A review receipt must never leak filenames, asset IDs, raw licenses,
    attribution, paths, URLs, digests or collection brief text.  The query is
    intentionally narrower than ``_collection_detail`` for that reason.
    """

    rows = conn.execute(
        """SELECT i.role, i.favorite, i.user_declared_duration_seconds,
                  i.attribution, i.license_note,
                  a.id, a.state, a.extension, a.content_type
           FROM web_media_items AS i
           LEFT JOIN web_asset_files AS a
             ON a.id=i.asset_id AND a.account_id=i.account_id
           WHERE i.collection_id=? AND i.account_id=?""",
        (collection_id, account_id),
    ).fetchall()
    role_counts = {"music": 0, "sfx": 0, "reference": 0}
    favorite = duration_declared = attribution_missing = license_missing = unavailable = 0
    for row in rows:
        role = str(row[0] or "")
        if role in role_counts:
            role_counts[role] += 1
        favorite += int(bool(row[1]))
        duration_declared += int(row[2] is not None)
        attribution_missing += int(not str(row[3] or "").strip())
        license_missing += int(not str(row[4] or "").strip())
        asset_active = bool(row[5]) and str(row[6] or "") == "active" and _is_audio_asset(row[7], row[8])
        unavailable += int(not asset_active)
    return {
        "total": len(rows),
        **role_counts,
        "favorite": favorite,
        "duration_declared": duration_declared,
        "attribution_missing": attribution_missing,
        "license_missing": license_missing,
        "unavailable": unavailable,
        "collection_rights_note_declared": rights_note_declared,
    }


def _collection_review_pack(snapshot: dict[str, Any], summary: dict[str, int | bool]) -> dict[str, Any]:
    """Build a finite review checklist without exposing the saved source.

    The result deliberately uses only state/count signals.  It does not infer
    whether a right is valid, a reference is licensed, audio has been heard or
    a release has been approved; those require a real human and a separately
    authorized delivery workflow.
    """

    has_brief = bool(str(snapshot.get("creative_brief") or "").strip())
    metadata_gap = (
        int(summary["total"]) < 1
        or int(summary["attribution_missing"]) > 0
        or int(summary["license_missing"]) > 0
        or int(summary["unavailable"]) > 0
        or not bool(summary["collection_rights_note_declared"])
    )
    review_state = "needs_brief" if not has_brief else "needs_reference_metadata" if metadata_gap else "human_review_required"
    checks = [
        {
            "id": "brief_originality",
            "state": "needs_human_review" if has_brief else "needs_input",
            "label": "Brief và tính nguyên bản",
            "note": "Kiểm tra brief mô tả ý định gốc, không mô phỏng nghệ sĩ, tác phẩm, giai điệu hoặc giọng cụ thể.",
        },
        {
            "id": "reference_metadata",
            "state": "needs_human_review" if not metadata_gap else "needs_metadata",
            "label": "Reference và metadata",
            "note": "Rà soát attribution, license, trạng thái tệp và bối cảnh dùng cho từng reference trước khi chọn nguồn âm thanh.",
        },
        {
            "id": "mix_accessibility",
            "state": "needs_human_review",
            "label": "Mix và khả năng tiếp cận",
            "note": "Người biên tập cần kiểm tra nhạc không che lời đọc, CTA, phụ đề, cảnh báo hoặc thông tin pháp lý trên media thật.",
        },
        {
            "id": "release_handoff",
            "state": "needs_human_review",
            "label": "Bàn giao phát hành",
            "note": "Xác nhận quyền, thương hiệu, consent và yêu cầu phát hành tại workflow được cấp riêng; review này không phê duyệt hay bàn giao output.",
        },
    ]
    if [item["id"] for item in checks] != list(COLLECTION_REVIEW_PACK_SECTION_IDS):
        raise RuntimeError("Collection review checklist không nhất quán")
    return {
        "review_state": review_state,
        "policy": {"status": "clear", "marker": None},
        "reference_summary": summary,
        "checks": checks,
        "cautions": [
            "Gói review chỉ tổng hợp metadata Web theo collection hiện tại; nó không phát, phân tích hoặc xác minh bất kỳ tệp audio nào.",
            "Attribution, license và ghi chú quyền là thông tin tự khai báo. Không trạng thái nào trong gói này là xác nhận quyền thương mại hoặc clearance.",
            "Không có provider, catalog, preview, audio output, job, ví Xu, thanh toán, Bot hoặc Telegram delivery trong thao tác review này.",
        ],
    }


def _music_prompt_composer_line(
    value: Any,
    *,
    label: str,
    minimum: int,
    maximum: int,
    allow_empty: bool = False,
) -> str:
    """Validate one transient music-plan field without widening collections.

    Durable Media Workspace collections intentionally support a broader owned
    authoring surface.  This request/response-only composer cannot accept
    markup, source media, opaque handles, secrets or payment artefacts because
    it must never become an implicit provider or delivery interface.
    """

    text = _single_line(value, label=label, minimum=minimum, maximum=maximum, allow_empty=allow_empty)
    if text and (
        MUSIC_PROMPT_COMPOSER_MARKUP_PATTERN.search(text)
        or MUSIC_PROMPT_COMPOSER_URL_OR_FILE_PATTERN.search(text)
        or MUSIC_PROMPT_COMPOSER_HANDLE_PATTERN.search(text)
    ):
        raise ValueError(f"{label} không nhận markup, URL/file, handle hoặc mã/tham chiếu hệ thống ngoài")
    return text


def _music_prompt_composer_code(value: Any, *, label: str, allowed: frozenset[str] | set[str]) -> str:
    raw = _music_prompt_composer_line(value, label=label, minimum=1, maximum=64)
    normalized = raw.lower()
    # Codes are part of the public API contract, so accepting an implicit
    # case-folded alias would make the strict client/server schema ambiguous.
    if raw != normalized or normalized not in allowed:
        raise ValueError(f"{label} không hợp lệ")
    return normalized


def _music_prompt_composer_output_line(
    value: Any,
    *,
    label: str,
    minimum: int = 2,
    maximum: int = MUSIC_PROMPT_COMPOSER_MAX_TEXT,
) -> str:
    """Revalidate local deterministic response text before rendering it."""

    return _music_prompt_composer_line(value, label=label, minimum=minimum, maximum=maximum)


def _music_prompt_composer_marker(*parts: Any) -> str:
    """Return a narrow copyright/originality guard marker, if present.

    This does not perform rights clearance.  It only prevents the static
    suggestion catalog from turning a request to imitate a song, artist,
    singer, beat, melody or vocal identity into a generic workaround prompt.
    """

    normalized = re.sub(r"\s+", " ", " ".join(str(part or "") for part in parts)).strip().casefold()[:12_000]
    for marker in MUSIC_PROMPT_COMPOSER_COPYRIGHT_MARKERS:
        if marker in normalized:
            return marker
    return ""


def _music_prompt_composer_boundary() -> dict[str, Any]:
    """Return the exact no-execution boundary for this planning receipt."""

    return {
        "execution": "web_native_deterministic_music_prompt_only",
        "input_persisted": False,
        "source_audio_inspected": False,
        "provider_called": False,
        "ai_music_called": False,
        "lyrics_generated": False,
        "audio_created": False,
        "preview_created": False,
        "output_created": False,
        "job_created": False,
        "wallet_mutated": False,
        "payment_started": False,
        "asset_saved": False,
        "collection_saved": False,
        "publish_action_created": False,
        "telegram_called": False,
        "rights_verified": False,
    }


def _music_direction_preset_boundary() -> dict[str, Any]:
    """Return the no-runtime receipt boundary for Music Directions.

    The response deliberately has the same all-false side-effect contract as
    the lower-level Composer, with a distinct execution label so a consumer
    cannot mistake this Web preset tool for audio generation or a Bot flow.
    """

    return {
        **_music_prompt_composer_boundary(),
        "execution": "web_native_deterministic_music_direction_only",
    }


def _sfx_cue_sheet_boundary() -> dict[str, Any]:
    """Return the explicit no-runtime boundary for an SFX editorial brief.

    A cue sheet describes where an editor may consider an accent after they
    inspect real media.  It does not inspect that media, search a sound
    catalog, create a sound, preview, output, job, asset, collection or any
    Bot state.  Keeping these flags literal makes the receipt safe to render
    as an advisory Web-native surface instead of a disguised provider action.
    """

    return {
        **_music_prompt_composer_boundary(),
        "execution": "web_native_deterministic_sfx_cue_sheet_only",
        "source_video_inspected": False,
        "catalog_searched": False,
        "sfx_generated": False,
    }


def _music_prompt_composer_guard(marker: str) -> dict[str, Any] | None:
    if not marker:
        return None
    return envelope(
        False,
        "Mô tả cần được viết lại theo hướng nguyên bản, không mô phỏng nghệ sĩ, ca sĩ, bài hát, beat, giai điệu hoặc giọng cụ thể.",
        data=_music_prompt_composer_boundary(),
        status_name="guarded",
        error_code="WEB_MUSIC_PROMPT_COPYRIGHT_GUARD",
    )


def _music_direction_preset_guard(marker: str) -> dict[str, Any] | None:
    """Guard Music Directions without returning the Composer boundary."""

    if not marker:
        return None
    return envelope(
        False,
        "Mô tả cần được viết lại theo hướng nguyên bản, không mô phỏng nghệ sĩ, ca sĩ, bài hát, beat, giai điệu hoặc giọng cụ thể.",
        data=_music_direction_preset_boundary(),
        status_name="guarded",
        error_code="WEB_MUSIC_DIRECTION_COPYRIGHT_GUARD",
    )


def _sfx_cue_sheet_guard(marker: str) -> dict[str, Any] | None:
    """Keep a rights-sensitive brief guarded without producing a cue sheet."""

    if not marker:
        return None
    return envelope(
        False,
        "Brief cần được viết lại theo hướng nguyên bản, không mô phỏng nghệ sĩ, ca sĩ, bài hát, beat, giai điệu hoặc giọng cụ thể.",
        data=_sfx_cue_sheet_boundary(),
        status_name="guarded",
        error_code="WEB_SFX_CUE_COPYRIGHT_GUARD",
    )


def _music_prompt_composer_excerpt(value: Any, limit: int = 180) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    return text if len(text) <= limit else f"{text[: max(1, limit - 1)].rstrip()}…"


def _music_prompt_composer_catalog(mode: str, language: str) -> list[dict[str, str]]:
    """Return six local Bot-inspired directions for first/next-three rotation."""

    catalog_mode = "lyrics" if mode in {"lyrics", "script"} else "melody" if mode == "melody" else "background"
    if catalog_mode == "lyrics":
        vi_rows = [
            ("Giai điệu pop bán hàng", "tươi sáng, dễ nhớ, thúc đẩy mua hàng", "105-125 nhịp/phút", "trống pop, trầm gọn, synth nhấn, vỗ tay nhẹ", "30-45 giây", "giọng hát rõ câu nhấn, không mô phỏng nghệ sĩ", "Mở một câu thu hút, đoạn kể vấn đề, điệp khúc nêu lợi ích, lời kêu gọi nhẹ.", "Quảng cáo sản phẩm ngắn, tiếp thị liên kết, ra mắt ưu đãi"),
            ("Kể chuyện guitar mộc", "ấm áp, chân thật, giàu tính kể chuyện", "75-95 nhịp/phút", "guitar mộc, piano nhẹ, bộ gõ êm", "45-60 giây", "giọng hát tự nhiên, cảm xúc vừa phải", "Mở bằng tình huống đời thường, chuyển sang giải pháp, kết bằng câu đọng lại thương hiệu.", "Câu chuyện thương hiệu, đánh giá trải nghiệm, so sánh trước và sau"),
            ("Nhạc hiệu thương hiệu ngắn", "sáng sủa, gọn gàng, dễ thuộc", "115-130 nhịp/phút", "gảy dây, chuông nhẹ, nhịp gọn, trầm đơn giản", "18-25 giây", "câu hát ngắn dễ nhớ, giai điệu nguyên bản", "Tên sản phẩm, lợi ích chính và nhịp khẩu hiệu ngắn; không tự bịa cam kết.", "Mở và kết quảng cáo, nhận diện thương hiệu, cửa hàng nhỏ"),
            ("Giọng hát sang trọng nhẹ", "sang trọng, tiết chế, cảm xúc nhẹ nhàng", "70-88 nhịp/phút", "piano trầm ấm, nền êm, dàn dây nhẹ", "30-50 giây", "giọng hát tinh tế, ít lời", "Ít lời, nhiều khoảng nghỉ, nhấn cảm xúc và hình ảnh thương hiệu.", "Nước hoa, mỹ phẩm, thời trang, phim quảng cáo"),
            ("Điệp khúc ngắn bắt tai", "bắt tai, nhanh gọn, dễ nhớ ngay", "125-145 nhịp/phút", "trống gọn, trầm rõ nhịp, lớp giọng hát nguyên bản", "10-20 giây", "câu hát lặp ngắn, giai điệu nguyên bản", "Một câu nhấn lặp có kiểm soát, câu sau nêu lợi ích đã duyệt hoặc lời kêu gọi mềm.", "Video ngắn, giới thiệu bán hàng nhanh"),
            ("Nhạc doanh nghiệp tích cực", "tin cậy, tích cực, chuyên nghiệp", "90-110 nhịp/phút", "piano, trống nhẹ, nền ấm, guitar sạch", "45-60 giây", "giọng hát truyền cảm hứng, nguyên bản", "Tầm nhìn, niềm tin và lời mời đồng hành; không hứa hẹn tuyệt đối.", "Phần mềm dịch vụ, doanh nghiệp, video giới thiệu dịch vụ"),
        ]
        en_rows = [
            ("Sales pop hook", "bright, memorable, purchase-oriented", "105-125 BPM", "pop drums, clean bass, synth hook, light claps", "30-45s", "clear hook vocal, no artist imitation", "One-line hook, problem verse, benefit chorus, gentle CTA.", "TikTok/Reels product ads, affiliate, launch offer"),
            ("Storytelling acoustic", "warm, grounded, narrative", "75-95 BPM", "acoustic guitar, piano pad, soft percussion", "45-60s", "natural vocal with gentle emotion", "Open on an everyday situation, move to a solution, end with a brand-memory line.", "Brand story, emotional UGC, before/after"),
            ("Short brand jingle", "bright, concise, easy to recall", "115-130 BPM", "pluck, bell, light beat, simple bass", "18-25s", "short vocal hook, original melody", "Product name, reviewed benefit, and a short slogan rhythm; no invented claim.", "Ad intro/outro, brand recall, small shops"),
            ("Light luxury vocal", "premium, restrained, softly emotional", "70-88 BPM", "felt piano, cinematic pad, soft strings", "30-50s", "minimal premium vocal", "Few words, more breathing room, emphasize emotion and brand imagery.", "Fragrance, cosmetics, fashion, cinematic ads"),
            ("Short viral chant", "catchy, quick, immediately memorable", "125-145 BPM", "short drums, punchy bass, original vocal texture", "10-20s", "short original chant", "Use one controlled repeated hook, then a reviewed benefit or gentle CTA.", "Shorts/Reels, fast sales video"),
            ("Mini corporate anthem", "trustworthy, positive, professional", "90-110 BPM", "piano, light drums, warm pad, clean guitar", "45-60s", "original inspirational vocal", "Vision, trust, and an invitation to collaborate; no absolute promise.", "SaaS, companies, service introduction video"),
        ]
    elif catalog_mode == "melody":
        vi_rows = [
            ("Giai điệu 3 nốt dễ nhớ", "sáng, gọn, dễ nhận diện", "100-118 nhịp/phút", "piano gảy, chuông nhẹ, synth êm", "10-20 giây", "không lời hát hoặc ngân nhẹ tạm", "Không lời; giữ giai điệu nguyên bản ba nốt, không dựa vào bản nhạc có sẵn.", "Nhạc hiệu logo, mở đầu ngắn, nhận diện thương hiệu"),
            ("Nhạc điện ảnh tăng dần", "tăng dần, cảm xúc, mở rộng", "75-90 nhịp/phút", "dàn dây, piano, nền thoáng, nhịp trầm sâu", "20-40 giây", "không lời hát", "Không lời; phát triển giai điệu nguyên bản từ chi tiết nhỏ tới đoạn hé lộ.", "Giới thiệu sản phẩm, so sánh trước và sau, quảng cáo cao cấp"),
            ("Nhịp công nghệ gọn sạch", "hiện đại, sạch, mạch lạc", "105-124 nhịp/phút", "nhịp điện tử gọn, synth tối giản, trống nhẹ", "18-30 giây", "không lời hát", "Không lời; nhịp giai điệu sạch sẽ, chừa khoảng cho lời đọc.", "Công cụ AI, ứng dụng, bảng điều khiển, hướng dẫn"),
            ("Giai điệu mộc ấm áp", "ấm áp, gần gũi, đáng tin cậy", "78-96 nhịp/phút", "guitar mộc, piano, bộ gõ chổi nhẹ", "20-45 giây", "không lời hát", "Không lời; giai điệu mộc nguyên bản, ưu tiên mạch kể chuyện nhẹ nhàng.", "Đánh giá sản phẩm, kể chuyện, nội dung gia đình"),
            ("Vòng nhạc ngắn bắt nhịp", "ngắn gọn, bắt nhịp, dễ lặp lại", "128-140 nhịp/phút", "trống gọn, trầm nhấn, giai điệu dẫn synth", "8-18 giây", "không lời hát", "Không lời; vòng nhạc nguyên bản gọn gàng, không lặp lại giai điệu thương hiệu khác.", "Đoạn mở đầu video, video trải nghiệm, video ngắn"),
            ("Tối giản sang trọng", "tĩnh lặng, cao cấp, tiết chế", "62-82 nhịp/phút", "piano trầm ấm, nền sâu, điểm nhấn nhẹ", "20-35 giây", "không lời hát", "Không lời; tối giản khoảng nghỉ và sắc thái âm thanh nguyên bản.", "Nước hoa, mỹ phẩm, thời trang, cảnh chủ đạo"),
        ]
        en_rows = [
            ("Memorable three-note motif", "bright, concise, identifiable", "100-118 BPM", "piano pluck, bell, soft synth", "10-20s", "no vocal or a light placeholder hum", "Instrumental only; keep an original three-note motif with no borrowed melody.", "Logo sound, short intro, brand cue"),
            ("Cinematic rise", "expanding, emotional, gradual", "75-90 BPM", "strings, piano, airy pad, low hit", "20-40s", "no vocal", "Instrumental only; grow an original motif from a small detail into a reveal.", "Product reveal, before/after, premium ad"),
            ("Clean tech pulse", "modern, clean, automated", "105-124 BPM", "digital pulse, minimal synth, soft kick", "18-30s", "no vocal", "Instrumental only; use a clean original pulse with room for voice-over.", "AI tool, app, dashboard, tutorial"),
            ("Warm acoustic motif", "warm, relatable, trustworthy", "78-96 BPM", "acoustic guitar, piano, brushed percussion", "20-45s", "no vocal", "Instrumental only; use an original acoustic motif and gentle story flow.", "Review, storytelling, family/emotion"),
            ("Viral loop", "short, rhythmic, loop-friendly", "128-140 BPM", "snappy drums, bass stab, synth lead", "8-18s", "no vocal", "Instrumental only; keep an original concise loop without recreating a recognizable hook.", "Opening hook, UGC, short reels"),
            ("Luxury minimal", "calm, premium, sparse", "62-82 BPM", "felt piano, deep pad, subtle texture", "20-35s", "no vocal", "Instrumental only; use sparse pauses and original texture.", "Fragrance, cosmetics, fashion, hero shot"),
        ]
    else:
        vi_rows = [
            ("Vui tươi / bán hàng", "tươi sáng, tích cực, tạo thiện cảm mua hàng", "110-125 nhịp/phút", "trống nhẹ, synth mềm, gảy dây, vỗ tay nhẹ", "18-30 giây", "không lời hát", "Không lời; ưu tiên nhạc nền gọn để lời đọc và lời kêu gọi luôn rõ.", "Video ngắn, đánh giá sản phẩm, lời kêu gọi rõ ràng"),
            ("Điện ảnh / cao cấp", "sang trọng, cảm xúc vừa phải, tôn thương hiệu", "80-95 nhịp/phút", "piano, dàn dây nhẹ, nền êm, âm trầm nhẹ", "30-60 giây", "không lời hát", "Không lời; giữ không gian cảm xúc và không lấn át lời đọc.", "Quảng cáo cao cấp, hình ảnh chủ đạo, giới thiệu sản phẩm"),
            ("Nhẹ nhàng / cảm xúc", "ấm áp, tin cậy, phù hợp kể chuyện", "70-90 nhịp/phút", "guitar mộc, piano nhẹ, nền êm dịu", "30-45 giây", "không lời hát", "Không lời; giữ câu nhạc đơn giản để kể chuyện tự nhiên.", "Video có lời đọc, đánh giá chân thật, so sánh trước và sau"),
            ("Công nghệ / tương lai", "gọn sạch, hiện đại, mạch lạc", "100-118 nhịp/phút", "synth tối giản, nhịp điện tử gọn, bộ gõ sạch", "18-30 giây", "không lời hát", "Không lời; nhịp sạch sẽ, không che thao tác hoặc lời đọc.", "Công cụ AI, phần mềm dịch vụ, màn hình hướng dẫn"),
            ("Nhịp ngắn / bắt tai", "nhanh gọn, bắt nhịp, trẻ trung", "125-140 nhịp/phút", "trống gọn, trầm ngắn, đoạn synth nguyên bản", "10-20 giây", "không lời hát", "Không lời; đoạn nhạc nguyên bản ngắn gọn, tránh mô phỏng giai điệu quen thuộc.", "Mở đầu video, bắt nhịp xu hướng, video trải nghiệm ngắn"),
            ("Tối giản sang trọng", "tĩnh lặng, cao cấp, ít chi tiết", "65-85 nhịp/phút", "piano trầm ấm, nền sâu, nhịp chạm nhẹ", "20-40 giây", "không lời hát", "Không lời; khoảng nghỉ tối giản, ưu tiên hình ảnh và sản phẩm.", "Nước hoa, mỹ phẩm, thời trang, video thương hiệu"),
        ]
        en_rows = [
            ("Bright sales", "bright, positive, purchase-friendly", "110-125 BPM", "light drums, soft synth, pluck, light claps", "18-30s", "no vocal", "Instrumental only; keep the bed concise so voice and CTA remain clear.", "TikTok/Reels/Shorts, product review, clear CTA"),
            ("Cinematic premium", "premium, moderately emotional, brand-led", "80-95 BPM", "piano, soft strings, ambient pad, light sub bass", "30-60s", "no vocal", "Instrumental only; retain emotional space without overtaking narration.", "Premium ad, key visual, product reveal"),
            ("Warm emotional", "warm, trustworthy, narrative", "70-90 BPM", "acoustic guitar, light piano, soft pad", "30-45s", "no vocal", "Instrumental only; keep a simple phrase for natural storytelling.", "Voice-over, honest review, before/after"),
            ("Technology future", "clean, modern, automated", "100-118 BPM", "minimal synth, digital pulse, clean percussion", "18-30s", "no vocal", "Instrumental only; use a clean pulse that does not mask actions or narration.", "AI tool, SaaS, dashboard, automation"),
            ("Viral short", "quick, rhythmic, youthful", "125-140 BPM", "snappy drums, short bass, original synth hook", "10-20s", "no vocal", "Instrumental only; use a short original hook and avoid a recognizable motif.", "Opening hook, trend, short UGC"),
            ("Minimal luxury", "calm, premium, sparse", "65-85 BPM", "felt piano, deep pad, soft ticks", "20-40s", "no vocal", "Instrumental only; use minimal rests and prioritize imagery and product detail.", "Fragrance, cosmetics, fashion, brand ad"),
        ]
    rows = vi_rows if language == "vi" else en_rows
    return [
        {
            "name": name,
            "mood": mood,
            "tempo": tempo,
            "instruments": instruments,
            "duration": duration,
            "vocal": vocal,
            "lyric_direction": lyric_direction,
            "use_case": use_case,
        }
        for name, mood, tempo, instruments, duration, vocal, lyric_direction, use_case in rows
    ]


class MusicPromptComposerRequest(BaseModel):
    """Strict input for the Bot-derived, non-persistent music prompt tool."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    description: StrictStr
    mode: StrictStr
    language: StrictStr
    suggestion_set: StrictStr
    selected_suggestion: StrictInt = Field(ge=1, le=3)

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: StrictStr) -> str:
        return _music_prompt_composer_line(
            value,
            label="Mô tả nhạc",
            minimum=2,
            maximum=MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION,
        )

    @field_validator("mode")
    @classmethod
    def validate_mode(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Chế độ prompt nhạc", allowed=MUSIC_PROMPT_COMPOSER_MODES)

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Ngôn ngữ", allowed=MUSIC_PROMPT_COMPOSER_LANGUAGES)

    @field_validator("suggestion_set")
    @classmethod
    def validate_suggestion_set(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Nhóm gợi ý", allowed=MUSIC_PROMPT_COMPOSER_SETS)


class MusicDirectionPresetRequest(BaseModel):
    """Strict, server-owned input for the five Web Music Directions presets.

    It intentionally does not expose Composer mode/set/choice controls.  A
    client therefore cannot replay an old Bot payload, select an unspecified
    catalog entry, or rely on a fallback default.  The endpoint resolves the
    reviewed Web ID itself before using the shared deterministic composer.
    """

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    description: StrictStr
    language: StrictStr
    web_preset_id: StrictStr

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: StrictStr) -> str:
        text = _music_prompt_composer_line(
            value,
            label="Mô tả nhạc",
            minimum=2,
            maximum=MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION,
        )
        if MUSIC_DIRECTION_PRESET_RAW_BOT_INPUT_PATTERN.fullmatch(text):
            raise ValueError("Mô tả nhạc không nhận callback, lệnh hoặc keyword Bot; hãy viết brief Web đầy đủ")
        return text

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Ngôn ngữ", allowed=MUSIC_PROMPT_COMPOSER_LANGUAGES)

    @field_validator("web_preset_id")
    @classmethod
    def validate_web_preset_id(cls, value: StrictStr) -> str:
        raw = _music_prompt_composer_line(value, label="Preset Music Directions", minimum=1, maximum=64)
        # Unlike language codes, this ID is intentionally opaque.  Do not
        # case-fold aliases: callers must use the exact reviewed Web value.
        if raw not in MUSIC_DIRECTION_PRESET_IDS:
            raise ValueError("Preset Music Directions không hợp lệ")
        return raw


class SfxCueSheetRequest(BaseModel):
    """Strict, transient request for an editorial SFX cue sheet.

    This is deliberately not a SFX catalog, a Bot callback adapter, an audio
    upload, a preview selector or an execution request.  The browser chooses a
    reviewed opaque Web preset plus a normal editorial brief; the server owns
    every semantic cue/template in the returned text-only receipt.
    """

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    description: StrictStr
    language: StrictStr
    web_sfx_preset_id: StrictStr

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: StrictStr) -> str:
        text = _music_prompt_composer_line(
            value,
            label="Brief SFX",
            minimum=2,
            maximum=MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION,
        )
        if SFX_CUE_SHEET_RAW_BOT_INPUT_PATTERN.fullmatch(text):
            raise ValueError("Brief SFX không nhận callback, lệnh, preview/select hoặc keyword Bot; hãy viết brief Web đầy đủ")
        return text

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Ngôn ngữ", allowed=MUSIC_PROMPT_COMPOSER_LANGUAGES)

    @field_validator("web_sfx_preset_id")
    @classmethod
    def validate_web_sfx_preset_id(cls, value: StrictStr) -> str:
        raw = _music_prompt_composer_line(value, label="Preset SFX Cue Sheet", minimum=1, maximum=64)
        # Opaque IDs intentionally have no aliases or fallback direction.
        if raw not in SFX_CUE_SHEET_PRESET_IDS:
            raise ValueError("Preset SFX Cue Sheet không hợp lệ")
        return raw


class SfxCueSheetCue(BaseModel):
    """One semantic editorial position, not an audio or provider object."""

    model_config = ConfigDict(extra="forbid")

    ordinal: StrictInt = Field(ge=1, le=3)
    placement_id: StrictStr
    placement: StrictStr
    cue_role: StrictStr
    direction: StrictStr
    mix_note: StrictStr
    avoid_note: StrictStr
    editorial_note: StrictStr

    @field_validator("placement_id")
    @classmethod
    def validate_placement_id(cls, value: StrictStr) -> str:
        if value not in SFX_CUE_SHEET_PLACEMENT_IDS:
            raise ValueError("Vị trí cue SFX không hợp lệ")
        return value

    @field_validator("placement", "cue_role", "direction", "mix_note", "avoid_note", "editorial_note")
    @classmethod
    def validate_text(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Nội dung cue SFX", maximum=1_600)


class SfxCueSheetResult(BaseModel):
    """Exact browser schema for a stateless SFX editorial receipt."""

    model_config = ConfigDict(extra="forbid")

    title: StrictStr
    description: StrictStr
    language: StrictStr
    web_sfx_preset_id: StrictStr
    cue_family: StrictStr
    cues: list[SfxCueSheetCue] = Field(min_length=3, max_length=3)
    placement_notice: StrictStr
    cautions: list[StrictStr] = Field(default_factory=list, max_length=6)
    review_before_use: list[StrictStr] = Field(min_length=1, max_length=6)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Tiêu đề SFX Cue Sheet", maximum=180)

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(
            value,
            label="Brief SFX kết quả",
            maximum=MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION,
        )

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Ngôn ngữ kết quả", allowed=MUSIC_PROMPT_COMPOSER_LANGUAGES)

    @field_validator("web_sfx_preset_id")
    @classmethod
    def validate_web_sfx_preset_id(cls, value: StrictStr) -> str:
        if value not in SFX_CUE_SHEET_PRESET_IDS:
            raise ValueError("Preset SFX Cue Sheet kết quả không hợp lệ")
        return value

    @field_validator("cue_family")
    @classmethod
    def validate_cue_family(cls, value: StrictStr) -> str:
        if value not in SFX_CUE_SHEET_FAMILIES:
            raise ValueError("Cue family kết quả không hợp lệ")
        return value

    @field_validator("placement_notice")
    @classmethod
    def validate_placement_notice(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Ghi chú vị trí cue SFX", maximum=1_200)

    @field_validator("cautions", "review_before_use")
    @classmethod
    def validate_lists(cls, value: list[StrictStr], info: Any) -> list[str]:
        if not isinstance(value, list):
            raise ValueError("Danh sách review SFX Cue Sheet không hợp lệ")
        label = "Lưu ý SFX Cue Sheet" if info.field_name == "cautions" else "Checklist review SFX Cue Sheet"
        return [_music_prompt_composer_output_line(item, label=label, maximum=1_600) for item in value]

    def model_post_init(self, __context: Any) -> None:
        expected_family = SFX_CUE_SHEET_PRESET_MAP[self.web_sfx_preset_id]["cue_family"]
        if self.cue_family != expected_family:
            raise ValueError("Cue family phải khớp preset SFX Cue Sheet")
        if [item.ordinal for item in self.cues] != [1, 2, 3]:
            raise ValueError("Cue SFX phải có ba ordinal liên tiếp từ một đến ba")
        if [item.placement_id for item in self.cues] != ["opening", "transition", "closing"]:
            raise ValueError("Cue SFX phải giữ thứ tự mở đầu, chuyển đoạn và kết thúc")


def _require_memory_handoff_enabled() -> None:
    """Require the Web-owned Memory capability for an explicit durable save.

    The stateless Composer remains usable while Memory Center is under
    maintenance. The separate save route must not bypass that maintenance
    switch or create a second note store in Media Workspace.
    """

    if not memory_center_enabled():
        raise HTTPException(
            status_code=503,
            detail="Memory Center đang tạm dừng để bảo trì. WEBAPP_MEMORY_CENTER_ENABLED chưa được bật.",
        )


class MusicPromptComposerMemorySaveRequest(MusicPromptComposerRequest):
    """Narrow, explicit save of one reviewed deterministic direction.

    The browser supplies only the original bounded Composer inputs plus its
    confirmation destination and idempotency key. It cannot send a generated
    prompt/body/title, select another account, attach an audio asset, or point
    this route at a Telegram pending record.
    """

    destination: StrictStr
    idempotency_key: StrictStr

    @field_validator("destination")
    @classmethod
    def validate_destination(cls, value: StrictStr) -> str:
        if _music_prompt_composer_line(value, label="Đích lưu", minimum=1, maximum=32).lower() != "memory_note":
            raise ValueError("Music Prompt Composer hiện chỉ hỗ trợ lưu vào Memory Center")
        return "memory_note"

    @field_validator("idempotency_key")
    @classmethod
    def validate_idempotency_key(cls, value: StrictStr) -> str:
        return _idempotency_key(value)


class MusicPromptComposerSuggestion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    choice: StrictInt = Field(ge=1, le=3)
    name: StrictStr
    mood: StrictStr
    tempo: StrictStr
    instruments: StrictStr
    duration: StrictStr
    vocal: StrictStr
    lyric_direction: StrictStr
    use_case: StrictStr
    prompt: StrictStr

    @field_validator("name", "mood", "tempo", "instruments", "duration", "vocal", "lyric_direction", "use_case", "prompt")
    @classmethod
    def validate_text(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Nội dung hướng nhạc")


class MusicPromptComposerUsageNotes(BaseModel):
    model_config = ConfigDict(extra="forbid")

    voice_mix_notes: StrictStr
    edit_notes: StrictStr
    rights_notes: StrictStr
    delivery_notes: StrictStr

    @field_validator("voice_mix_notes", "edit_notes", "rights_notes", "delivery_notes")
    @classmethod
    def validate_notes(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Ghi chú dùng prompt nhạc")


class MusicPromptComposerResult(BaseModel):
    """Exact browser schema for a deterministic, copy-only music receipt."""

    model_config = ConfigDict(extra="forbid")

    title: StrictStr
    description: StrictStr
    mode: StrictStr
    language: StrictStr
    suggestion_set: StrictStr
    selected_suggestion: StrictInt = Field(ge=1, le=3)
    suggestions: list[MusicPromptComposerSuggestion] = Field(min_length=3, max_length=3)
    selected_direction: MusicPromptComposerSuggestion
    usage_notes: MusicPromptComposerUsageNotes
    cautions: list[StrictStr] = Field(default_factory=list, max_length=6)
    review_before_use: list[StrictStr] = Field(min_length=1, max_length=6)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(value, label="Tiêu đề prompt nhạc", maximum=180)

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: StrictStr) -> str:
        return _music_prompt_composer_output_line(
            value,
            label="Mô tả prompt nhạc kết quả",
            maximum=MUSIC_PROMPT_COMPOSER_MAX_DESCRIPTION,
        )

    @field_validator("mode")
    @classmethod
    def validate_mode(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Chế độ prompt nhạc kết quả", allowed=MUSIC_PROMPT_COMPOSER_MODES)

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Ngôn ngữ kết quả", allowed=MUSIC_PROMPT_COMPOSER_LANGUAGES)

    @field_validator("suggestion_set")
    @classmethod
    def validate_suggestion_set(cls, value: StrictStr) -> str:
        return _music_prompt_composer_code(value, label="Nhóm gợi ý kết quả", allowed=MUSIC_PROMPT_COMPOSER_SETS)

    @field_validator("cautions", "review_before_use")
    @classmethod
    def validate_lists(cls, value: list[StrictStr], info: Any) -> list[str]:
        if not isinstance(value, list):
            raise ValueError("Danh sách review prompt nhạc không hợp lệ")
        label = "Lưu ý prompt nhạc" if info.field_name == "cautions" else "Checklist review prompt nhạc"
        return [_music_prompt_composer_output_line(item, label=label) for item in value]

    def model_post_init(self, __context: Any) -> None:
        if [item.choice for item in self.suggestions] != [1, 2, 3]:
            raise ValueError("Suggestions phải có đúng ba lựa chọn theo thứ tự")
        if self.selected_direction.model_dump() != self.suggestions[self.selected_suggestion - 1].model_dump():
            raise ValueError("Selected direction phải khớp selected suggestion")


def _music_prompt_composer_suggestions(payload: MusicPromptComposerRequest) -> list[dict[str, Any]]:
    catalog = _music_prompt_composer_catalog(payload.mode, payload.language)
    offset = 0 if payload.suggestion_set == "primary" else 3
    selected = catalog[offset:offset + 3]
    description = _music_prompt_composer_excerpt(payload.description, 180)
    result: list[dict[str, Any]] = []
    for choice, item in enumerate(selected, start=1):
        if payload.language == "vi":
            prompt = (
                f"Hướng âm nhạc nguyên bản để biên tập (không tạo tệp nhạc): {item['name']} cho {description}; "
                f"sắc thái: {item['mood']}; nhịp độ: {item['tempo']}; nhạc cụ: {item['instruments']}; "
                f"thời lượng gợi ý: {item['duration']}; giọng hát: {item['vocal']}; định hướng lời: {item['lyric_direction']}; "
                "không mô phỏng nghệ sĩ, ca sĩ, bài hát, giai điệu hay giọng hát cụ thể."
            )
        else:
            prompt = (
                f"Original editorial music direction only, no audio creation: {item['name']} for {description}; "
                f"mood {item['mood']}; tempo {item['tempo']}; instruments {item['instruments']}; "
                f"duration {item['duration']}; vocal {item['vocal']}; lyric direction {item['lyric_direction']}; "
                "do not imitate a named artist, song, melody, beat, or voice."
            )
        result.append({"choice": choice, **item, "prompt": prompt})
    return result


def _music_prompt_composer_usage_notes(*, language: str, mode: str) -> dict[str, str]:
    if language == "vi":
        mode_vi = {"background": "nhạc nền", "lyrics": "lời bài hát", "melody": "giai điệu"}.get(mode, "âm nhạc")
        return {
            "voice_mix_notes": "Giữ nhạc nền nhỏ hơn lời đọc và chừa khoảng nghỉ hợp lý; đây chỉ là ghi chú biên tập, hệ thống không trực tiếp hòa âm.",
            "edit_notes": f"Dùng định hướng {mode_vi} để kiểm tra nhịp điệu, điểm nhấn, tốc độ và chuyển cảnh trước khi dựng ở công cụ khác.",
            "rights_notes": "Vui lòng tự xác nhận bản quyền, ghi công tác giả, quyền thương mại, nhãn hiệu và tài liệu tham chiếu; công cụ này không xác minh quyền thay bạn.",
            "delivery_notes": "Nội dung chỉ dùng để sao chép và biên tập. Hệ thống không tạo bản nhạc, bản nghe thử, tác vụ xử lý hay bàn giao tệp từ kết quả này.",
        }
    return {
        "voice_mix_notes": "Keep music below narration and leave breathing room; this is editorial guidance only and does not mix or process audio.",
        "edit_notes": f"Use the {mode} direction to review pacing, hook, tempo, and transitions before moving to a separate workflow.",
        "rights_notes": "Independently confirm license, attribution, commercial rights, brands, and every reference; this tool verifies none of them.",
        "delivery_notes": "Prompts are for copying or editing only. This receipt creates no audio, preview, output, job, or delivery.",
    }


def _compose_music_prompt(payload: MusicPromptComposerRequest) -> dict[str, Any]:
    """Build the Bot-derived suggestion receipt without creating music/media."""

    suggestions = _music_prompt_composer_suggestions(payload)
    if payload.language == "vi":
        title = "Gợi ý hướng âm nhạc"
        cautions = [
            "Đây là hướng dẫn dạng văn bản; không tạo nhạc, lời bài hát, âm thanh, bản nghe thử hay tác vụ xử lý.",
            "Không dùng hướng dẫn này để mô phỏng nghệ sĩ, ca sĩ, bài hát, giai điệu, nhịp điệu hoặc giọng hát cụ thể.",
            "Mọi thông tin quảng cáo, tên riêng, thương hiệu, lời bài hát, bản quyền và điều khoản phát hành cần được kiểm tra riêng.",
        ]
        review = [
            "Rà soát tính nguyên bản và độ chính xác của mô tả trước khi dùng ở nơi khác.",
            "Xác nhận bản quyền đối với lời bài hát, thương hiệu, nhân vật, nội dung tham chiếu và mẫu âm thanh trước khi sản xuất nhạc.",
            "Kiểm tra nhạc nền không che lời đọc, lời kêu gọi hoặc thông tin quan trọng trước khi dựng bản phát hành.",
        ]
    else:
        title = "Music prompt direction pack"
        cautions = [
            "This is a text-only prompt direction; it creates no music, lyrics, audio, preview, output, or job.",
            "Do not use this direction to imitate a named artist, singer, song, beat, melody, or voice.",
            "Every claim, name, brand, lyric, license, and release term needs separate review.",
        ]
        review = [
            "Review originality and the accuracy of the description before use elsewhere.",
            "Confirm rights for lyrics, brands, people, references, samples, and commercial use before a separate audio workflow.",
            "Check that music does not mask narration, CTA, or important information before release editing.",
        ]
    result = {
        "title": title,
        "description": payload.description,
        "mode": payload.mode,
        "language": payload.language,
        "suggestion_set": payload.suggestion_set,
        "selected_suggestion": payload.selected_suggestion,
        "suggestions": suggestions,
        "selected_direction": dict(suggestions[payload.selected_suggestion - 1]),
        "usage_notes": _music_prompt_composer_usage_notes(language=payload.language, mode=payload.mode),
        "cautions": cautions,
        "review_before_use": review,
    }
    return MusicPromptComposerResult.model_validate(result).model_dump()


def _music_direction_preset_composer_payload(payload: MusicDirectionPresetRequest) -> MusicPromptComposerRequest:
    """Resolve a reviewed Web preset to Composer internals on the server.

    ``web_preset_id`` was strictly validated above, but this defensive lookup
    remains explicit so this route can never silently choose a default if the
    catalog changes.  The browser never selects or submits these internal
    Composer selection fields; it may only verify the bounded server receipt.
    """

    try:
        mode, suggestion_set, selected_suggestion = MUSIC_DIRECTION_PRESET_MAP[payload.web_preset_id]
    except KeyError as exc:  # Defensive: no fallback is permitted for a preset.
        raise HTTPException(status_code=422, detail="Preset Music Directions không hợp lệ") from exc
    return MusicPromptComposerRequest(
        description=payload.description,
        mode=mode,
        language=payload.language,
        suggestion_set=suggestion_set,
        selected_suggestion=selected_suggestion,
    )


def _sfx_cue_sheet_rows(payload: SfxCueSheetRequest) -> list[dict[str, str | int]]:
    """Build three semantic editor notes without fabricating a media timeline.

    The only positions here are editorial labels.  A real source video/audio
    timeline has not been uploaded, inspected or parsed, so returning seconds
    or offsets would falsely imply knowledge this request does not contain.
    """

    try:
        preset = SFX_CUE_SHEET_PRESET_MAP[payload.web_sfx_preset_id]
    except KeyError as exc:  # Defensive: validation already rejects a fallback.
        raise HTTPException(status_code=422, detail="Preset SFX Cue Sheet không hợp lệ") from exc

    excerpt = _music_prompt_composer_excerpt(payload.description, 180)
    # A customer brief often already ends in punctuation.  Keep the rendered
    # editorial sentence clean instead of displaying a distracting ``..`` in
    # the cue card, while still terminating an unpunctuated excerpt safely.
    excerpt_sentence = excerpt if excerpt.endswith((".", "!", "?", "…")) else f"{excerpt}."
    if payload.language == "vi":
        label = preset["label_vi"]
        direction = preset["direction_vi"]
        definitions = (
            (
                "opening",
                "Mở đầu",
                "Neo nhịp nhận diện",
                f"Dùng hướng {label.lower()}: {direction}. Bám vào câu mở hoặc hình ảnh đầu trong yêu cầu: {excerpt_sentence}",
                "Giữ hiệu ứng ngắn gọn và nhường ưu tiên cho lời mở đầu, thông tin chính hoặc âm thanh hiện trường.",
                "Tránh âm thanh nhận diện của thương hiệu khác, mẫu âm thanh chưa rõ bản quyền hoặc hiệu ứng làm mờ đoạn mở đầu.",
                "Người dựng tự chọn thời điểm đặt chính xác sau khi có video và nhịp dựng thật.",
            ),
            (
                "transition",
                "Chuyển đoạn / bằng chứng",
                "Làm rõ thay đổi cảnh",
                f"Dùng hướng {label.lower()}: {direction}. Chỉ nhấn khi yêu cầu chuyển ý, đổi cảnh hoặc đưa dẫn chứng: {excerpt_sentence}",
                "Giảm âm lượng hiệu ứng nếu đang có lời đọc, phụ đề dày hoặc âm thanh gốc quan trọng.",
                "Không lặp hiệu ứng ở mọi lần chuyển cảnh; tránh cảm giác thông báo liên tục hoặc gây mệt tai.",
                "Người dựng đối chiếu nhịp điệu, nhịp hình và nội dung đã duyệt trước khi đặt hiệu ứng.",
            ),
            (
                "closing",
                "Kết thúc / lời kêu gọi",
                "Khép nhịp và chừa chỗ cho hành động",
                f"Dùng hướng {label.lower()}: {direction}. Hỗ trợ lời kêu gọi hoặc câu kết trong yêu cầu: {excerpt_sentence}",
                "Để hiệu ứng lùi sau lời kêu gọi, logo, thông tin pháp lý và lời đọc quan trọng thay vì cạnh tranh với chúng.",
                "Tránh đóng bằng âm thanh nhận diện của bên thứ ba hoặc hiệu ứng quá mạnh làm sai sắc thái thương hiệu.",
                "Người dựng xác nhận lời kêu gọi, logo, lời đọc và thông tin pháp lý vẫn rõ ràng trên bản dựng cuối.",
            ),
        )
    else:
        label = preset["label_en"]
        direction = preset["direction_en"]
        definitions = (
            (
                "opening",
                "Opening",
                "Anchor the opening rhythm",
                f"Use the {label.lower()} direction: {direction}. Support the first line or visual described in the brief: {excerpt_sentence}",
                "Keep the cue concise and give priority to opening narration, core information, or location sound.",
                "Avoid another brand's signature sound, unverified samples, or a cue that masks the hook.",
                "The editor chooses the exact placement only after real media and edit pacing are available.",
            ),
            (
                "transition",
                "Transition / proof",
                "Clarify a scene change",
                f"Use the {label.lower()} direction: {direction}. Accent only a narrative turn, scene change, or proof point in the brief: {excerpt_sentence}",
                "Reduce the cue when voice-over, dense captions, or important location sound is present.",
                "Do not repeat it on every cut; avoid a constant-notification feel or listener fatigue.",
                "The editor checks pacing, picture rhythm, and approved messaging before placing the cue.",
            ),
            (
                "closing",
                "Call to action / closing",
                "Close the rhythm and leave room for action",
                f"Use the {label.lower()} direction: {direction}. Support the call to action or final line in the brief: {excerpt_sentence}",
                "Place the cue behind the call to action, logo, legal copy, and critical narration rather than competing with them.",
                "Avoid ending with a third-party signature sound or an impact that changes the brand tone.",
                "The editor confirms the call to action, logo, narration, and legal information remain clear in the final edit.",
            ),
        )
    return [
        {
            "ordinal": ordinal,
            "placement_id": placement_id,
            "placement": placement,
            "cue_role": cue_role,
            "direction": cue_direction,
            "mix_note": mix_note,
            "avoid_note": avoid_note,
            "editorial_note": editorial_note,
        }
        for ordinal, (placement_id, placement, cue_role, cue_direction, mix_note, avoid_note, editorial_note) in enumerate(
            definitions,
            start=1,
        )
    ]


def _compose_sfx_cue_sheet(payload: SfxCueSheetRequest) -> dict[str, Any]:
    """Return a text-only, stateless SFX cue-sheet receipt for Web editing."""

    preset = SFX_CUE_SHEET_PRESET_MAP[payload.web_sfx_preset_id]
    if payload.language == "vi":
        title = "Bảng gợi ý hiệu ứng âm thanh"
        placement_notice = (
            "Ba vị trí là nhãn định hướng biên tập: mở đầu, chuyển đoạn và kết thúc / lời kêu gọi. Hệ thống không nhận, đọc hoặc phân tích video, âm thanh nguồn, "
            "nên gợi ý này chưa có mốc thời gian hay tệp âm thanh thực."
        )
        cautions = [
            "Đây chỉ là bảng gợi ý dạng văn bản; không tìm kho âm thanh, không tạo hiệu ứng, bản nghe thử, tệp âm thanh hay tác vụ sản xuất.",
            "Không dùng gợi ý này để sao chép âm thanh nhận diện, mẫu âm thanh hay dấu ấn thương hiệu của bên thứ ba.",
            "Vui lòng tự kiểm tra bản quyền, ghi công tác giả, quyền thương mại, nhãn hiệu, lời đọc, phụ đề và yêu cầu phát hành ở bước riêng.",
        ]
        review = [
            "Đối chiếu từng vị trí gợi ý với tiến trình video thật trước khi chọn hoặc chèn bất kỳ âm thanh nào.",
            "Kiểm tra hiệu ứng không che lời đọc, lời kêu gọi hành động, phụ đề, âm thanh hiện trường, cảnh báo hoặc thông tin pháp lý.",
            "Xác nhận tệp âm thanh cuối cùng có bản quyền phù hợp và đúng sắc thái thương hiệu trước khi xuất bản.",
        ]
    else:
        title = "Editorial sound-effect suggestions"
        placement_notice = (
            "The three positions are editorial labels only: opening, transition, and call to action / closing. The service does not receive, read, or analyze "
            "source video or audio, so these suggestions contain no timestamp, timeline, or actual sound file."
        )
        cautions = [
            "These are text-only suggestions; the service searches no library and creates no sound effect, preview, audio file, output, job, or asset.",
            "Do not use these suggestions to copy a third party's signature sound, sample, sonic identity, or brand identifier.",
            "Independently check license, attribution, commercial rights, brands, narration, subtitles, and release requirements in a separate step.",
        ]
        review = [
            "Match each suggested position to the real media timeline before selecting or placing any sound.",
            "Check that an effect does not mask narration, call to action, subtitles, location sound, warnings, or legal information.",
            "Confirm that the final audio file is appropriately licensed and fits the brand tone before release.",
        ]
    result = {
        "title": title,
        "description": payload.description,
        "language": payload.language,
        "web_sfx_preset_id": payload.web_sfx_preset_id,
        "cue_family": preset["cue_family"],
        "cues": _sfx_cue_sheet_rows(payload),
        "placement_notice": placement_notice,
        "cautions": cautions,
        "review_before_use": review,
    }
    return SfxCueSheetResult.model_validate(result).model_dump()


def _music_prompt_composer_memory_note(composer: dict[str, Any]) -> tuple[str, str, list[str]]:
    """Serialize the server-recomputed selected direction as one Web note.

    This is not a generic note body sent by the browser. The persisted text is
    derived from the same strict Composer result inside the write transaction,
    so the selected direction remains canonical and cannot be replaced with
    arbitrary browser-authored content.
    """

    try:
        result = MusicPromptComposerResult.model_validate(composer).model_dump()
        selected = dict(result["selected_direction"])
        usage = dict(result["usage_notes"])
        title = _single_line(
            "Music Prompt Composer",
            label="Tiêu đề ghi chú",
            minimum=3,
            maximum=MAX_MEMORY_NOTE_TITLE,
        )
        lines = [
            "Music Prompt Composer — bản nháp Web đã được dựng lại trên máy chủ.",
            f"Mô tả: {result['description']}",
            f"Chế độ: {result['mode']}",
            f"Ngôn ngữ: {result['language']}",
            f"Nhóm gợi ý: {result['suggestion_set']}",
            f"Lựa chọn đã lưu: {result['selected_suggestion']}",
            "",
            "## Hướng nhạc đã chọn",
            f"Tên: {selected['name']}",
            f"Mood: {selected['mood']}",
            f"Tempo: {selected['tempo']}",
            f"Nhạc cụ: {selected['instruments']}",
            f"Thời lượng: {selected['duration']}",
            f"Vocal: {selected['vocal']}",
            f"Hướng lời: {selected['lyric_direction']}",
            f"Ngữ cảnh dùng: {selected['use_case']}",
            "",
            "## Prompt đã chọn",
            str(selected["prompt"]),
            "",
            "## Ghi chú biên tập",
            f"- Voice/mix: {usage['voice_mix_notes']}",
            f"- Biên tập: {usage['edit_notes']}",
            f"- Quyền: {usage['rights_notes']}",
            f"- Delivery: {usage['delivery_notes']}",
            "",
            "## Lưu ý",
        ]
        lines.extend(f"- {item}" for item in result["cautions"])
        lines.extend(("", "## Kiểm tra trước khi sử dụng"))
        lines.extend(f"- {item}" for item in result["review_before_use"])
        lines.extend(
            (
                "",
                "Ghi chú này không tạo nhạc, lyrics, audio, preview, output, job, tài sản, thanh toán, publish hay gửi Telegram.",
            )
        )
        content = _content(
            "\n".join(lines),
            label="Nội dung ghi chú Music Prompt Composer",
            maximum=MAX_MEMORY_NOTE_CONTENT,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return title, content, [
        "music-prompt-composer",
        f"music-mode-{result['mode']}",
        f"music-language-{result['language']}",
    ]


def _music_prompt_composer_memory_boundaries(
    *,
    draft_recomputed_on_server: bool = True,
    web_note_persisted: bool = True,
) -> dict[str, bool | str]:
    """State the exact side effects of Composer-to-Memory handoff."""

    return {
        "execution": "web_native_memory_note_server_recomputed",
        "draft_recomputed_on_server": draft_recomputed_on_server,
        "web_note_persisted": web_note_persisted,
        "browser_result_persisted": False,
        "pending_bot_save_created": False,
        "telegram_state_changed": False,
        "bot_called": False,
        "bridge_called": False,
        "source_audio_inspected": False,
        "provider_called": False,
        "ai_music_called": False,
        "lyrics_generated": False,
        "audio_created": False,
        "preview_created": False,
        "output_created": False,
        "job_created": False,
        "wallet_mutated": False,
        "payment_started": False,
        "asset_saved": False,
        "collection_saved": False,
        "publish_action_created": False,
        "delivery_created": False,
        "fact_checked": False,
        "rights_verified": False,
    }


@router.post("/tools/music-prompt-composer")
async def compose_music_prompt(
    payload: MusicPromptComposerRequest,
    account: dict = Depends(require_csrf),
):
    """Return a transient music direction receipt with no media execution."""

    _require_enabled()
    del account  # Signed session/CSRF is the only account boundary for this tool.
    guarded = _music_prompt_composer_guard(_music_prompt_composer_marker(payload.description))
    if guarded:
        return guarded
    composer = _compose_music_prompt(payload)
    return envelope(
        True,
        "Đã lập ba hướng âm nhạc bằng văn bản để bạn xem xét. Hệ thống không tạo tệp nhạc, lời bài hát, bản nghe thử, tác vụ hay thao tác thanh toán nào.",
        data={"composer": composer, **_music_prompt_composer_boundary()},
        status_name="draft",
    )


@router.post("/tools/music-directions/compose")
async def compose_music_direction_presets(
    payload: MusicDirectionPresetRequest,
    account: dict = Depends(require_csrf),
):
    """Return three transient directions from one explicit Web preset.

    This is not a compatibility endpoint for Bot callbacks.  It performs no
    database or Memory write, provider/Bot/bridge request, audio/preview/job
    creation, wallet/payment mutation, asset/collection save, publishing or
    Telegram action.
    """

    _require_enabled()
    del account  # Signed session/CSRF is the only account boundary for this tool.
    guarded = _music_direction_preset_guard(_music_prompt_composer_marker(payload.description))
    if guarded:
        return guarded
    composer = _compose_music_prompt(_music_direction_preset_composer_payload(payload))
    return envelope(
        True,
        "Đã lập ba hướng âm nhạc bằng văn bản từ mẫu bạn chọn. Hệ thống không tạo tệp nhạc, lời bài hát, bản nghe thử, tác vụ hay thao tác thanh toán nào.",
        data={"composer": composer, **_music_direction_preset_boundary()},
        status_name="draft",
    )


@router.post("/tools/sfx-cue-sheet/compose")
async def compose_sfx_cue_sheet(
    payload: SfxCueSheetRequest,
    account: dict = Depends(require_csrf),
):
    """Return three advisory SFX positions from one explicit Web preset.

    This endpoint remains intentionally separate from Bot SFX callbacks and
    from any provider/library flow.  It never receives source media, searches
    a catalog, creates/plays/downloads audio, opens a job, touches a wallet or
    payment, stores an asset/collection, or changes Telegram state.
    """

    _require_enabled()
    del account  # Signed session/CSRF is the only account boundary for this tool.
    guarded = _sfx_cue_sheet_guard(_music_prompt_composer_marker(payload.description))
    if guarded:
        return guarded
    cue_sheet = _compose_sfx_cue_sheet(payload)
    return envelope(
        True,
        "Đã lập ba vị trí gợi ý hiệu ứng âm thanh bằng văn bản để rà soát. Hệ thống không đọc video nguồn và không tìm kho âm thanh, tạo hiệu ứng, bản nghe thử, tác vụ hay thao tác thanh toán nào.",
        data={"cue_sheet": cue_sheet, **_sfx_cue_sheet_boundary()},
        status_name="draft",
    )


@router.post("/tools/music-prompt-composer/save")
async def save_music_prompt_composer_to_memory(
    payload: MusicPromptComposerMemorySaveRequest,
    request: Request,
    account: dict = Depends(require_csrf),
):
    """Persist one server-recomputed music direction as a private Web note.

    This is deliberately separate from the stateless Composer preview. It
    never reads or creates Bot pending state, calls a bridge/provider, creates
    a job, changes wallet/payment state, stores an audio asset, writes a media
    collection, publishes content, or delivers media. Only the signed Web
    account receives an owner-scoped Memory Center note.
    """

    _require_enabled()
    _require_memory_handoff_enabled()
    marker = _music_prompt_composer_marker(payload.description)
    if marker:
        return envelope(
            False,
            "Mô tả cần được viết lại theo hướng nguyên bản trước khi lưu vào Memory Center.",
            data={
                "destination": "memory_note",
                **_music_prompt_composer_memory_boundaries(
                    draft_recomputed_on_server=False,
                    web_note_persisted=False,
                ),
            },
            status_name="guarded",
            error_code="WEB_MUSIC_PROMPT_COPYRIGHT_GUARD",
        )

    account_id = str(account["id"])
    key = _idempotency_key(payload.idempotency_key)
    fingerprint = _fingerprint(
        {
            "action": "music_prompt_composer_memory_save",
            "destination": payload.destination,
            "description": payload.description,
            "mode": payload.mode,
            "language": payload.language,
            "suggestion_set": payload.suggestion_set,
            "selected_suggestion": payload.selected_suggestion,
        }
    )

    def operation(conn: Any) -> dict[str, Any]:
        # Recompute the exact selected direction inside the write transaction.
        # The browser never sends generated prompt/body/title material.
        composer = _compose_music_prompt(payload)
        note_title, note_content, tags = _music_prompt_composer_memory_note(composer)
        active_count = conn.execute(
            "SELECT COUNT(*) FROM web_memory_notes WHERE account_id=? AND state='active'",
            (account_id,),
        ).fetchone()
        if int(active_count[0] or 0) >= MAX_MEMORY_NOTES_PER_ACCOUNT:
            return envelope(
                False,
                "Memory Center đã đạt giới hạn ghi chú đang hoạt động cho Web account này.",
                data={
                    "destination": "memory_note",
                    **_music_prompt_composer_memory_boundaries(
                        draft_recomputed_on_server=True,
                        web_note_persisted=False,
                    ),
                },
                status_name="guarded",
                error_code="WEB_MEMORY_NOTE_LIMIT",
            )
        note_id = str(uuid.uuid4())
        now = utc_now()
        category = "Music Prompt Composer"
        priority = "normal"
        tags_json = json.dumps(tags, ensure_ascii=False, separators=(",", ":"))
        conn.execute(
            """INSERT INTO web_memory_notes
               (id, account_id, title, content, tags_json, category, priority, state, revision, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1, ?, ?)""",
            (note_id, account_id, note_title, note_content, tags_json, category, priority, now, now),
        )
        conn.execute(
            """INSERT INTO web_memory_note_versions
               (id, note_id, account_id, revision, title, content, tags_json, category, priority, created_at)
               VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)""",
            (str(uuid.uuid4()), note_id, account_id, note_title, note_content, tags_json, category, priority, now),
        )
        conn.execute(
            """INSERT INTO web_memory_events (id, account_id, note_id, reminder_id, action, created_at)
               VALUES (?, ?, ?, NULL, ?, ?)""",
            (str(uuid.uuid4()), account_id, note_id, "note_created", now),
        )
        _record_audit(
            conn,
            account_id=account_id,
            canonical_user_id=str(account.get("canonical_user_id") or "") or None,
            action="web.media_workspace.music_prompt_composer.save_memory",
            request_id=_request_id(request),
            target=note_id,
            detail="server-recomputed music prompt direction saved as web-owned memory note",
        )
        return envelope(
            True,
            "Đã lưu hướng prompt nhạc vào Memory Center của Web. Không tạo pending Telegram, nhạc, audio, job, tài sản, thanh toán hay publish.",
            data={
                "note": {
                    "id": note_id,
                    "revision": 1,
                    "state": "active",
                    "category": category,
                    "priority": priority,
                },
                "destination": "memory_note",
                **_music_prompt_composer_memory_boundaries(),
            },
            status_name="completed",
        )

    return _idempotent(
        f"web-media-workspace:{account_id}:music-prompt-composer:save-memory",
        account_id,
        key,
        fingerprint,
        operation,
    )


@router.get("/summary")
async def media_workspace_summary(account: dict = Depends(require_account)):
    _require_enabled()
    with read_transaction() as conn:
        data = _summary_data(conn, account_id=str(account["id"]))
    return envelope(True, "Tổng quan Audio Library & Briefing của Web account hiện tại.", data=data, status_name="read_only")


@router.get("/policy")
async def media_workspace_policy(account: dict = Depends(require_account)):
    _require_enabled()
    return envelope(
        True,
        "Chính sách Audio Library & Briefing được nạp ở chế độ chỉ đọc.",
        data={
            "policy": [
                "Không yêu cầu mô phỏng nghệ sĩ, bài hát, giai điệu, beat hoặc giọng cụ thể.",
                "Bạn tự kiểm tra quyền thương mại, attribution, license và điều khoản nền tảng trước khi đăng.",
                "Chỉ Asset Vault audio thuộc Web account hiện tại được gắn vào collection; URL, Telegram file ID và provider preview không được nhận.",
            ],
            "guarded_capabilities": ["provider_library", "ai_generation", "audio_enhance", "audio_translate", "mux_render", "provider_preview"],
            "execution": "authoring_only",
        },
        status_name="read_only",
    )


@router.get("/audio-assets")
async def list_audio_assets(
    q: str = "",
    limit: int = 50,
    offset: int = 0,
    account: dict = Depends(require_account),
):
    _require_enabled()
    query = _safe_filter(q, label="Từ khóa audio", maximum=100)
    bounded = max(1, min(int(limit), MAX_LIST_LIMIT))
    bounded_offset = max(0, min(int(offset), 10_000))
    audio_clauses: list[str] = []
    audio_params: list[Any] = []
    # Keep the SQL predicate exactly aligned with ``_is_audio_asset``.  The
    # old implementation fetched the newest 300 arbitrary Vault files and
    # filtered them in Python, which made an older valid audio impossible to
    # find or attach once a user had a busy Asset Vault.
    for extension in sorted(AUDIO_EXTENSIONS):
        content_types = sorted(AUDIO_CONTENT_TYPES.get(extension, frozenset()))
        placeholders = ", ".join("?" for _ in content_types)
        audio_clauses.append(f"(LOWER(extension)=? AND LOWER(content_type) IN ({placeholders}))")
        audio_params.extend([extension, *content_types])
    clauses = ["account_id=?", "state='active'", f"({' OR '.join(audio_clauses)})"]
    params: list[Any] = [str(account["id"]), *audio_params]
    if query:
        like = f"%{_escaped_like(query)}%"
        clauses.append("(display_name LIKE ? ESCAPE '\\' OR original_filename LIKE ? ESCAPE '\\')")
        params.extend([like, like])
    with read_transaction() as conn:
        rows = conn.execute(
            """SELECT id, project_id, display_name, original_filename, extension, content_type, byte_size,
                      state, created_at, updated_at, archived_at
               FROM web_asset_files
               WHERE """ + " AND ".join(clauses) + """
               ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?""",
            (*params, bounded + 1, bounded_offset),
        ).fetchall()
    items = [_audio_asset_public(row) for row in rows[:bounded]]
    has_more = len(rows) > bounded
    return envelope(
        True,
        "Đã tải audio Asset Vault thuộc Web account hiện tại.",
        data={
            "items": items,
            "has_more": has_more,
            "next_offset": bounded_offset + bounded if has_more else None,
            "filters": {"q": query},
            "pagination": {"limit": bounded, "offset": bounded_offset, "returned": len(items)},
            "source": "asset_vault_owner_scoped",
        },
        status_name="read_only",
    )


@router.get("/library-items")
async def list_library_items(
    role: str,
    q: str = "",
    limit: int = 30,
    offset: int = 0,
    account: dict = Depends(require_account),
):
    """List active owner-attached music or SFX metadata without delivery.

    The old Telegram Music/SFX library is not a Web data source.  This route
    reads only the signed account's active collection attachments and has no
    provider, Bot, player, job, wallet, payment or Asset Vault write path.
    The deliberately small projection lets the browser find a collection
    without receiving a raw audio identifier or transportable media handle.
    """

    _require_enabled()
    role_filter = str(role or "").strip().lower()
    if role_filter not in {"music", "sfx"}:
        raise HTTPException(status_code=422, detail="Loại thư viện chỉ có thể là music hoặc sfx")
    query = _safe_filter(q, label="Từ khóa thư viện", maximum=100)
    bounded = max(1, min(int(limit), MAX_LIST_LIMIT))
    bounded_offset = max(0, min(int(offset), 10_000))

    # Keep this SQL predicate aligned with ``_is_audio_asset``.  Doing the
    # filtering in SQL before pagination means busy accounts do not lose an
    # older valid attachment behind non-audio or inactive rows.
    audio_clauses: list[str] = []
    audio_params: list[Any] = []
    for extension in sorted(AUDIO_EXTENSIONS):
        content_types = sorted(AUDIO_CONTENT_TYPES.get(extension, frozenset()))
        placeholders = ", ".join("?" for _ in content_types)
        audio_clauses.append(f"(LOWER(a.extension)=? AND LOWER(a.content_type) IN ({placeholders}))")
        audio_params.extend([extension, *content_types])
    clauses = [
        "i.account_id=?",
        "i.role=?",
        "c.state='active'",
        "a.state='active'",
        f"({' OR '.join(audio_clauses)})",
    ]
    params: list[Any] = [str(account["id"]), role_filter, *audio_params]
    if query:
        like = f"%{_escaped_like(query)}%"
        # Search only the concise metadata that this route is allowed to
        # return.  Asset Vault display labels can themselves be source-derived
        # when a customer omitted one, so this list searches only the explicit
        # item title, collection title and tags. Rights/attribution notes and
        # source filenames remain in their respective owner-scoped editor/Vault
        # views.
        clauses.append(
            "(i.title_override LIKE ? ESCAPE '\\' OR c.title LIKE ? ESCAPE '\\' "
            "OR i.tags_json LIKE ? ESCAPE '\\')"
        )
        params.extend([like, like, like])

    with read_transaction() as conn:
        rows = conn.execute(
            """SELECT c.id, c.title, i.role, i.title_override, i.tags_json, i.favorite,
                      i.user_declared_duration_seconds, i.updated_at, c.updated_at
               FROM web_media_items AS i
               JOIN web_media_collections AS c
                 ON c.id=i.collection_id AND c.account_id=i.account_id
               JOIN web_asset_files AS a
                 ON a.id=i.asset_id AND a.account_id=i.account_id
               WHERE """ + " AND ".join(clauses) + """
               ORDER BY i.favorite DESC, i.updated_at DESC, i.id DESC LIMIT ? OFFSET ?""",
            (*params, bounded + 1, bounded_offset),
        ).fetchall()
    items = [_library_item_public(row) for row in rows[:bounded]]
    has_more = len(rows) > bounded
    return envelope(
        True,
        "Đã tải thư viện nhạc/SFX riêng tư từ Audio Workspace của bạn.",
        data={
            "items": items,
            "filters": {"role": role_filter, "q": query},
            "pagination": {
                "limit": bounded,
                "offset": bounded_offset,
                "returned": len(items),
                "has_more": has_more,
                "next_offset": bounded_offset + bounded if has_more else None,
            },
            "boundary": _library_read_boundaries(),
        },
        status_name="read_only",
    )


@router.get("/collections/{collection_id}/items/{item_id}/preview")
async def preview_media_item(
    collection_id: str,
    item_id: str,
    request: Request,
    account: dict = Depends(require_account),
):
    """Stream one verified, owner-attached Web audio reference inline.

    This is a Web-native convenience for files the account uploaded and
    attached to its active collection.  It deliberately does not turn the
    Bot's short-lived cache indexes, Telegram file IDs, provider previews,
    selected-media state or a remote URL into a browser resource.  Every
    request reauthorizes ownership and rehashes the descriptor-pinned blob;
    there is no public/signed URL, range support, provider call, job, charge
    or output claim.
    """

    _require_enabled()
    _require_preview_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    item_id = _uuid(item_id, label="Media item ID")
    account_id = str(account["id"])
    with read_transaction() as conn:
        row = _previewable_item_asset_row(
            conn,
            collection_id=collection_id,
            item_id=item_id,
            account_id=account_id,
        )
    if not row:
        raise HTTPException(status_code=404, detail="Không tìm thấy audio preview thuộc collection hiện tại")
    stream = open_verified_private_asset_stream(
        storage_key=str(row[7]),
        expected_bytes=int(row[5]),
        expected_digest=str(row[6]),
    )
    if stream is None:
        raise HTTPException(status_code=404, detail="Audio preview không còn sẵn sàng")
    sealed_stream = seal_verified_private_file(
        stream,
        expected_bytes=int(row[5]),
        expected_digest=str(row[6]),
    )
    if sealed_stream is None:
        raise HTTPException(status_code=404, detail="Audio preview không còn sẵn sàng")
    with transaction() as conn:
        _audit(
            conn,
            request=request,
            account=account,
            action="web.media.item.preview",
            target=str(row[0]),
            detail=f"collection={collection_id};asset=owner_scoped_verified;delivery=inline_no_range",
        )
    return private_asset_inline_response(
        sealed_stream,
        byte_size=int(row[5]),
        media_type=str(row[4]),
        filename=str(row[2]),
    )


@router.get("/collections")
async def list_collections(
    limit: int = 30,
    offset: int = 0,
    state: str = "active",
    q: str = "",
    tag: str = "",
    prompt_mode: str = "",
    account: dict = Depends(require_account),
):
    _require_enabled()
    bounded = max(1, min(int(limit), MAX_LIST_LIMIT))
    bounded_offset = max(0, min(int(offset), 10_000))
    state_filter = str(state or "active").strip().lower()
    if state_filter not in {*COLLECTION_STATES, "all"}:
        raise HTTPException(status_code=422, detail="Bộ lọc trạng thái collection không hợp lệ")
    query = _safe_filter(q, label="Từ khóa collection", maximum=100)
    tag_filter = _safe_filter(tag, label="Tag", maximum=MAX_TAG_LENGTH)
    mode_filter = _safe_filter(prompt_mode, label="Chế độ brief", maximum=24).lower()
    if mode_filter and mode_filter not in PROMPT_MODES:
        raise HTTPException(status_code=422, detail="Bộ lọc chế độ brief không hợp lệ")
    clauses = ["account_id=?"]
    params: list[Any] = [str(account["id"])]
    if state_filter != "all":
        clauses.append("state=?")
        params.append(state_filter)
    if mode_filter:
        clauses.append("prompt_mode=?")
        params.append(mode_filter)
    if query:
        like = f"%{_escaped_like(query)}%"
        clauses.append("(title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR creative_brief LIKE ? ESCAPE '\\')")
        params.extend([like, like, like])
    if tag_filter:
        clauses.append("tags_json LIKE ? ESCAPE '\\'")
        params.append(f"%{_escaped_like(tag_filter)}%")
    with read_transaction() as conn:
        rows = conn.execute(
            f"""SELECT id, project_id, title, description, creative_brief, prompt_mode, use_context, tags_json,
                       rights_note, policy_marker, state, revision, created_at, updated_at, archived_at
                FROM web_media_collections WHERE {' AND '.join(clauses)}
                ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?""",
            (*params, bounded + 1, bounded_offset),
        ).fetchall()
    items = [_collection_public(row) for row in rows[:bounded]]
    has_more = len(rows) > bounded
    return envelope(
        True,
        "Đã tải Audio Library & Briefing riêng tư.",
        data={
            "items": items,
            "has_more": has_more,
            "next_offset": bounded_offset + bounded if has_more else None,
            "filters": {"q": query, "tag": tag_filter, "prompt_mode": mode_filter, "state": state_filter},
            "pagination": {"limit": bounded, "offset": bounded_offset, "returned": len(items)},
        },
        status_name="read_only",
    )


@router.post("/collections")
async def create_collection(payload: CollectionCreateRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    marker = _payload_policy_marker(payload)
    snapshot = _snapshot_from_payload(payload, marker=marker)
    fingerprint = _fingerprint({
        "title": payload.title, "description": _hash(payload.description), "brief": _hash(payload.creative_brief),
        "mode": payload.prompt_mode, "context": payload.use_context, "tags": payload.tags,
        "rights": _hash(payload.rights_note), "project_id": payload.project_id or None,
    })

    def operation(conn: Any) -> dict[str, Any]:
        guard = _policy_guard(snapshot)
        if guard:
            return guard
        count = conn.execute(
            "SELECT COUNT(*) FROM web_media_collections WHERE account_id=? AND state='active'",
            (account_id,),
        ).fetchone()
        if int(count[0] or 0) >= MAX_COLLECTIONS_PER_STATE:
            return envelope(False, "Đã đạt giới hạn collection active của Web account. Hãy archive collection cũ trước.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_LIMIT")
        _ensure_project_scope(conn, project_id=snapshot.get("project_id"), account_id=account_id)
        collection_id = str(uuid.uuid4())
        now = utc_now()
        _insert_collection(conn, collection_id=collection_id, account_id=account_id, snapshot=snapshot, revision=1, now=now)
        _insert_version(conn, collection_id=collection_id, account_id=account_id, revision=1, snapshot=snapshot, created_at=now)
        _event(conn, account_id=account_id, collection_id=collection_id, action="collection_created", revision=1)
        _audit(conn, request=request, account=account, action="web.media.collection.create", target=collection_id, detail=f"mode={snapshot['prompt_mode']};project={'yes' if snapshot.get('project_id') else 'no'}")
        row = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        return envelope(
            True,
            "Đã tạo Audio Library collection riêng tư.",
            data={"collection": _collection_public(row, include_content=True), "execution": "authoring_only"},
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:create", account_id, key, fingerprint, operation)


@router.get("/collections/{collection_id}")
async def get_collection(collection_id: str, account: dict = Depends(require_account)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    with read_transaction() as conn:
        detail = _collection_detail(conn, collection_id=collection_id, account_id=str(account["id"]))
    if not detail:
        return _collection_not_found()
    return envelope(True, "Đã tải collection riêng tư cùng history và audio references.", data=detail, status_name="read_only")


@router.patch("/collections/{collection_id}")
async def update_collection(collection_id: str, payload: CollectionUpdateRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    marker = _payload_policy_marker(payload)
    snapshot = _snapshot_from_payload(payload, marker=marker)
    fingerprint = _fingerprint({
        "id": collection_id, "revision": payload.expected_revision, "title": payload.title,
        "description": _hash(payload.description), "brief": _hash(payload.creative_brief), "mode": payload.prompt_mode,
        "context": payload.use_context, "tags": payload.tags, "rights": _hash(payload.rights_note), "project_id": payload.project_id or None,
    })

    def operation(conn: Any) -> dict[str, Any]:
        row = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        if not row:
            return _collection_not_found()
        if int(row[11]) != payload.expected_revision:
            return _revision_conflict()
        if str(row[10]) != "active":
            return envelope(False, "Collection đã archive và không thể chỉnh sửa trước khi khôi phục.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_ARCHIVED")
        guard = _policy_guard(snapshot)
        if guard:
            return guard
        if not _can_add_version(conn, collection_id=collection_id, account_id=account_id):
            return _version_limit()
        _ensure_project_scope(conn, project_id=snapshot.get("project_id"), account_id=account_id)
        revision = int(row[11]) + 1
        now = utc_now()
        _write_collection_update(conn, collection_id=collection_id, account_id=account_id, snapshot=snapshot, revision=revision, now=now, archived_at=None)
        _insert_version(conn, collection_id=collection_id, account_id=account_id, revision=revision, snapshot=snapshot, created_at=now)
        _event(conn, account_id=account_id, collection_id=collection_id, action="collection_updated", revision=revision)
        _audit(conn, request=request, account=account, action="web.media.collection.update", target=collection_id, detail=f"revision={revision};mode={snapshot['prompt_mode']}")
        updated = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        return envelope(
            True,
            "Đã lưu phiên bản collection mới.",
            data={"collection": _collection_public(updated, include_content=True), "execution": "authoring_only"},
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:update", account_id, key, fingerprint, operation)


def _collection_state_transition(*, collection_id: str, payload: RevisionMutationRequest, request: Request, account: dict, target_state: str, action: str) -> dict[str, Any]:
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({"id": collection_id, "revision": payload.expected_revision, "action": action})

    def operation(conn: Any) -> dict[str, Any]:
        row = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        if not row:
            return _collection_not_found()
        if int(row[11]) != payload.expected_revision:
            return _revision_conflict()
        if str(row[10]) == target_state:
            return envelope(False, "Collection đã ở trạng thái yêu cầu.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_STATE")
        snapshot = _snapshot_from_row(row, state=target_state)
        if target_state == "active":
            # History remains bounded.  A collection archived at that ceiling
            # must still be restorable: failing restore would make an ordinary
            # archive a permanent, surprising state transition.  The response
            # explicitly says when this transition could not add a snapshot.
            _ensure_project_scope(conn, project_id=snapshot.get("project_id"), account_id=account_id)
        revision = int(row[11]) + 1
        now = utc_now()
        archived_at = now if target_state == "archived" else None
        _write_collection_update(conn, collection_id=collection_id, account_id=account_id, snapshot=snapshot, revision=revision, now=now, archived_at=archived_at)
        snapshot_recorded = _can_add_version(conn, collection_id=collection_id, account_id=account_id)
        if snapshot_recorded:
            _insert_version(conn, collection_id=collection_id, account_id=account_id, revision=revision, snapshot=snapshot, created_at=now)
        _event(conn, account_id=account_id, collection_id=collection_id, action=action if snapshot_recorded else f"{action}_without_snapshot", revision=revision)
        _audit(conn, request=request, account=account, action=f"web.media.collection.{action}", target=collection_id, detail=f"revision={revision};snapshot={'yes' if snapshot_recorded else 'no'}")
        updated = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        return envelope(
            True,
            "Đã cập nhật trạng thái collection."
            + (" Lịch sử đã đạt giới hạn nên lần chuyển trạng thái này không thêm snapshot mới." if not snapshot_recorded else ""),
            data={
                "collection": _collection_public(updated, include_content=True),
                "history_snapshot_recorded": snapshot_recorded,
                "execution": "authoring_only",
            },
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:{action}", account_id, key, fingerprint, operation)


@router.post("/collections/{collection_id}/archive")
async def archive_collection(collection_id: str, payload: RevisionMutationRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    return _collection_state_transition(collection_id=_uuid(collection_id, label="Collection ID"), payload=payload, request=request, account=account, target_state="archived", action="collection_archived")


@router.post("/collections/{collection_id}/restore")
async def restore_collection(collection_id: str, payload: RevisionMutationRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    return _collection_state_transition(collection_id=_uuid(collection_id, label="Collection ID"), payload=payload, request=request, account=account, target_state="active", action="collection_restored")


@router.post("/collections/{collection_id}/duplicate")
async def duplicate_collection(collection_id: str, payload: DuplicateRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({"id": collection_id, "revision": payload.expected_revision, "title": payload.title})

    def operation(conn: Any) -> dict[str, Any]:
        source = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        if not source:
            return _collection_not_found()
        if int(source[11]) != payload.expected_revision:
            return _revision_conflict()
        active_count = conn.execute("SELECT COUNT(*) FROM web_media_collections WHERE account_id=? AND state='active'", (account_id,)).fetchone()
        if int(active_count[0] or 0) >= MAX_COLLECTIONS_PER_STATE:
            return envelope(False, "Đã đạt giới hạn collection active của Web account. Hãy archive collection cũ trước.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_LIMIT")
        snapshot = _snapshot_from_row(source, state="active")
        snapshot["title"] = payload.title or f"{snapshot['title']} (bản sao)"
        snapshot["policy_marker"] = _copyright_marker(snapshot["title"], snapshot["description"], snapshot["creative_brief"], snapshot["use_context"])
        guard = _policy_guard(snapshot)
        if guard:
            return guard
        _ensure_project_scope(conn, project_id=snapshot.get("project_id"), account_id=account_id)
        new_id = str(uuid.uuid4())
        now = utc_now()
        _insert_collection(conn, collection_id=new_id, account_id=account_id, snapshot=snapshot, revision=1, now=now)
        _insert_version(conn, collection_id=new_id, account_id=account_id, revision=1, snapshot=snapshot, created_at=now)
        _event(conn, account_id=account_id, collection_id=new_id, action="collection_duplicated", revision=1)
        _audit(conn, request=request, account=account, action="web.media.collection.duplicate", target=new_id, detail=f"source={collection_id};items_not_copied=yes")
        created = _collection_row(conn, collection_id=new_id, account_id=account_id)
        return envelope(
            True,
            "Đã nhân bản collection. Audio references không được sao chép tự động để tránh gắn nhầm bối cảnh.",
            data={"collection": _collection_public(created, include_content=True), "execution": "authoring_only"},
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:duplicate", account_id, key, fingerprint, operation)


@router.post("/collections/{collection_id}/restore-version")
async def restore_collection_version(collection_id: str, payload: RestoreVersionRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({"id": collection_id, "revision": payload.expected_revision, "restore": payload.revision})

    def operation(conn: Any) -> dict[str, Any]:
        current = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        if not current:
            return _collection_not_found()
        if int(current[11]) != payload.expected_revision:
            return _revision_conflict()
        if str(current[10]) != "active":
            return envelope(False, "Hãy khôi phục collection trước khi khôi phục một version metadata.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_ARCHIVED")
        if not _can_add_version(conn, collection_id=collection_id, account_id=account_id):
            return _version_limit()
        row = conn.execute(
            "SELECT snapshot_json FROM web_media_collection_versions WHERE collection_id=? AND account_id=? AND revision=?",
            (collection_id, account_id, payload.revision),
        ).fetchone()
        if not row:
            return envelope(False, "Không tìm thấy phiên bản collection thuộc Web account hiện tại.", status_name="guarded", error_code="WEB_MEDIA_VERSION_NOT_FOUND")
        try:
            stored = json.loads(str(row[0]))
            restored_payload = CollectionPayload.model_validate({
                "title": stored.get("title"), "description": stored.get("description", ""),
                "creative_brief": stored.get("creative_brief", ""), "prompt_mode": stored.get("prompt_mode", "background"),
                "use_context": stored.get("use_context", "general"), "tags": stored.get("tags", []),
                "rights_note": stored.get("rights_note", ""), "project_id": stored.get("project_id") or "",
            })
        except (TypeError, ValueError, json.JSONDecodeError) as exc:
            raise HTTPException(status_code=409, detail="Snapshot collection không hợp lệ") from exc
        marker = _payload_policy_marker(restored_payload)
        snapshot = _snapshot_from_payload(restored_payload, state="active", marker=marker)
        guard = _policy_guard(snapshot)
        if guard:
            return guard
        _ensure_project_scope(conn, project_id=snapshot.get("project_id"), account_id=account_id)
        revision = int(current[11]) + 1
        now = utc_now()
        _write_collection_update(conn, collection_id=collection_id, account_id=account_id, snapshot=snapshot, revision=revision, now=now, archived_at=None)
        _insert_version(conn, collection_id=collection_id, account_id=account_id, revision=revision, snapshot=snapshot, created_at=now)
        _event(conn, account_id=account_id, collection_id=collection_id, action="collection_version_restored", revision=revision)
        _audit(conn, request=request, account=account, action="web.media.collection.restore_version", target=collection_id, detail=f"from_revision={payload.revision};to_revision={revision};items_unchanged=yes")
        updated = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        return envelope(
            True,
            "Đã khôi phục metadata thành revision mới. Audio references không bị thay đổi tự động.",
            data={"collection": _collection_public(updated, include_content=True), "execution": "authoring_only"},
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:restore-version:{payload.revision}", account_id, key, fingerprint, operation)


@router.post("/collections/{collection_id}/compose")
async def compose_collection_brief(collection_id: str, payload: ComposeRequest, account: dict = Depends(require_csrf)):
    """Return deterministic textual directions; never call an AI/music engine."""
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    with read_transaction() as conn:
        row = _collection_row(conn, collection_id=collection_id, account_id=str(account["id"]))
    if not row:
        return _collection_not_found()
    if int(row[11]) != payload.expected_revision:
        return _revision_conflict()
    if str(row[10]) != "active":
        return envelope(False, "Collection đã archive. Hãy khôi phục trước khi soạn hướng prompt.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_ARCHIVED")
    snapshot = _snapshot_from_row(row)
    guard = _policy_guard(snapshot)
    if guard:
        return guard
    if not str(snapshot.get("creative_brief") or "").strip():
        return envelope(False, "Hãy thêm Music brief trước khi tạo hướng prompt cục bộ.", status_name="guarded", error_code="WEB_MEDIA_BRIEF_REQUIRED")
    return envelope(
        True,
        "Đã tạo 3 hướng brief cục bộ. Đây là text authoring, không phải yêu cầu AI, audio output, job hoặc báo giá.",
        data={
            "collection_id": collection_id,
            "revision": int(row[11]),
            "directions": _composer_directions(snapshot),
            "execution": "local_deterministic_draft_only",
            "provider_called": False,
            "charge_started": False,
        },
        status_name="draft",
    )


@router.post("/collections/{collection_id}/review-pack")
async def review_collection_pack(
    collection_id: str,
    payload: CollectionReviewPackRequest,
    account: dict = Depends(require_csrf),
):
    """Build one transient, collection-scoped review checklist.

    Apart from the normal signed-session ``last_seen`` touch performed by the
    authentication dependency before this handler, this intentionally makes no
    review/domain write—not even an idempotency/event/audit record—because a
    new review receipt is never an approval, delivery or durable state
    transition.  The handler reads only the signed owner's collection and
    attached-reference metadata, returns counts/finite text, and never sends
    the saved brief, rights note, license note, Asset Vault identifier, file
    name, URL or storage data back to the browser.
    """

    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    account_id = str(account["id"])
    with read_transaction() as conn:
        row = _collection_row(conn, collection_id=collection_id, account_id=account_id)
        if not row:
            return _collection_not_found()
        if int(row[11]) != payload.expected_revision:
            return _revision_conflict()
        if str(row[10]) != "active":
            return _collection_review_pack_guard(
                message="Collection đã archive. Hãy khôi phục trước khi lập gói review.",
                error_code="WEB_MEDIA_COLLECTION_ARCHIVED",
            )
        snapshot = _snapshot_from_row(row)
        if str(snapshot.get("policy_marker") or "") or _music_prompt_composer_marker(snapshot.get("creative_brief")):
            return _collection_review_pack_guard(
                message="Brief cần được chỉnh theo hướng nguyên bản trước khi lập gói review. Web không xác nhận mô phỏng nghệ sĩ, tác phẩm, giai điệu hoặc giọng.",
                error_code="WEB_AUDIO_REVIEW_PACK_POLICY_GUARD",
            )
        summary = _collection_review_reference_summary(
            conn,
            collection_id=collection_id,
            account_id=account_id,
            rights_note_declared=bool(str(snapshot.get("rights_note") or "").strip()),
        )
    return envelope(
        True,
        "Đã lập gói review theo collection hiện tại. Gói này chỉ là checklist Web-native, không tạo audio, approval hoặc delivery.",
        data={
            "collection_id": collection_id,
            "revision": int(row[11]),
            "review_pack": _collection_review_pack(snapshot, summary),
            **_collection_review_pack_boundary(),
        },
        status_name="draft",
    )


def _collection_for_item_mutation(conn: Any, *, collection_id: str, account_id: str, expected_revision: int) -> tuple[Any, ...] | dict[str, Any]:
    collection = _collection_row(conn, collection_id=collection_id, account_id=account_id)
    if not collection:
        return _collection_not_found()
    if int(collection[11]) != expected_revision:
        return _revision_conflict()
    if str(collection[10]) != "active":
        return envelope(False, "Collection đã archive và không thể thay đổi audio references.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_ARCHIVED")
    return collection


def _increment_item_revision(conn: Any, *, collection: tuple[Any, ...], account_id: str, action: str, request: Request, account: dict, target: str, detail: str) -> int:
    revision = int(collection[11]) + 1
    now = utc_now()
    conn.execute(
        "UPDATE web_media_collections SET revision=?, updated_at=? WHERE id=? AND account_id=?",
        (revision, now, str(collection[0]), account_id),
    )
    _event(conn, account_id=account_id, collection_id=str(collection[0]), action=action, revision=revision)
    _audit(conn, request=request, account=account, action=f"web.media.item.{action}", target=target, detail=f"collection={collection[0]};revision={revision};{detail}")
    return revision


@router.post("/collections/{collection_id}/items")
async def attach_media_item(collection_id: str, payload: AttachMediaItemRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({
        "collection": collection_id, "revision": payload.expected_revision, "asset": payload.asset_id, "role": payload.role,
        "label": payload.title_override, "attribution": _hash(payload.attribution), "license": _hash(payload.license_note),
        "tags": payload.tags, "favorite": payload.favorite, "duration": payload.user_declared_duration_seconds,
    })

    def operation(conn: Any) -> dict[str, Any]:
        collection = _collection_for_item_mutation(conn, collection_id=collection_id, account_id=account_id, expected_revision=payload.expected_revision)
        if isinstance(collection, dict):
            return collection
        asset = _audio_asset_row(conn, asset_id=payload.asset_id, account_id=account_id)
        if not asset:
            return _audio_asset_not_found()
        count = conn.execute("SELECT COUNT(*) FROM web_media_items WHERE collection_id=? AND account_id=?", (collection_id, account_id)).fetchone()
        if int(count[0] or 0) >= MAX_ITEMS_PER_COLLECTION:
            return envelope(False, "Collection đã đạt giới hạn audio references.", status_name="guarded", error_code="WEB_MEDIA_COLLECTION_ITEM_LIMIT")
        account_count = conn.execute("SELECT COUNT(*) FROM web_media_items WHERE account_id=?", (account_id,)).fetchone()
        if int(account_count[0] or 0) >= MAX_ITEMS_PER_ACCOUNT:
            return envelope(False, "Web account đã đạt giới hạn audio references.", status_name="guarded", error_code="WEB_MEDIA_ACCOUNT_ITEM_LIMIT")
        duplicate = conn.execute("SELECT id FROM web_media_items WHERE collection_id=? AND asset_id=?", (collection_id, payload.asset_id)).fetchone()
        if duplicate:
            return envelope(False, "Tệp audio này đã nằm trong collection.", status_name="guarded", error_code="WEB_MEDIA_ITEM_EXISTS")
        item_id = str(uuid.uuid4())
        now = utc_now()
        conn.execute(
            """INSERT INTO web_media_items
               (id, collection_id, account_id, asset_id, role, title_override, attribution, license_note, tags_json,
                favorite, user_declared_duration_seconds, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (item_id, collection_id, account_id, payload.asset_id, payload.role, payload.title_override, payload.attribution,
             payload.license_note, json.dumps(payload.tags, ensure_ascii=False, separators=(",", ":")), int(payload.favorite),
             payload.user_declared_duration_seconds, now, now),
        )
        revision = _increment_item_revision(conn, collection=collection, account_id=account_id, action="item_attached", request=request, account=account, target=item_id, detail=f"role={payload.role};asset=owner_checked")
        return envelope(
            True,
            "Đã gắn audio Asset Vault vào collection. Đây là reference riêng tư, không phải media output hay yêu cầu render.",
            data={
                "item_id": item_id,
                "collection_id": collection_id,
                "revision": revision,
                "execution": "authoring_only",
                "delivery": "asset_vault_attachment_only",
            },
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:item:attach", account_id, key, fingerprint, operation)


@router.patch("/collections/{collection_id}/items/{item_id}")
async def update_media_item(collection_id: str, item_id: str, payload: UpdateMediaItemRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    item_id = _uuid(item_id, label="Media item ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({
        "collection": collection_id, "item": item_id, "revision": payload.expected_revision, "role": payload.role,
        "label": payload.title_override, "attribution": _hash(payload.attribution), "license": _hash(payload.license_note),
        "tags": payload.tags, "favorite": payload.favorite, "duration": payload.user_declared_duration_seconds,
    })

    def operation(conn: Any) -> dict[str, Any]:
        collection = _collection_for_item_mutation(conn, collection_id=collection_id, account_id=account_id, expected_revision=payload.expected_revision)
        if isinstance(collection, dict):
            return collection
        row = conn.execute("SELECT id FROM web_media_items WHERE id=? AND collection_id=? AND account_id=?", (item_id, collection_id, account_id)).fetchone()
        if not row:
            return envelope(False, "Không tìm thấy audio reference thuộc collection hiện tại.", status_name="guarded", error_code="WEB_MEDIA_ITEM_NOT_FOUND")
        now = utc_now()
        conn.execute(
            """UPDATE web_media_items SET role=?, title_override=?, attribution=?, license_note=?, tags_json=?, favorite=?,
               user_declared_duration_seconds=?, updated_at=? WHERE id=? AND collection_id=? AND account_id=?""",
            (payload.role, payload.title_override, payload.attribution, payload.license_note,
             json.dumps(payload.tags, ensure_ascii=False, separators=(",", ":")), int(payload.favorite), payload.user_declared_duration_seconds,
             now, item_id, collection_id, account_id),
        )
        revision = _increment_item_revision(conn, collection=collection, account_id=account_id, action="item_updated", request=request, account=account, target=item_id, detail=f"role={payload.role};favorite={int(payload.favorite)}")
        return envelope(
            True,
            "Đã cập nhật metadata audio reference.",
            data={
                "item_id": item_id,
                "collection_id": collection_id,
                "revision": revision,
                "execution": "authoring_only",
                "delivery": "asset_vault_attachment_only",
            },
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:item:{item_id}:update", account_id, key, fingerprint, operation)


@router.post("/collections/{collection_id}/items/{item_id}/detach")
async def detach_media_item(collection_id: str, item_id: str, payload: DetachMediaItemRequest, request: Request, account: dict = Depends(require_csrf)):
    _require_enabled()
    collection_id = _uuid(collection_id, label="Collection ID")
    item_id = _uuid(item_id, label="Media item ID")
    key = _idempotency_key(payload.idempotency_key)
    account_id = str(account["id"])
    fingerprint = _fingerprint({"collection": collection_id, "item": item_id, "revision": payload.expected_revision, "detach": True})

    def operation(conn: Any) -> dict[str, Any]:
        collection = _collection_for_item_mutation(conn, collection_id=collection_id, account_id=account_id, expected_revision=payload.expected_revision)
        if isinstance(collection, dict):
            return collection
        row = conn.execute("SELECT id FROM web_media_items WHERE id=? AND collection_id=? AND account_id=?", (item_id, collection_id, account_id)).fetchone()
        if not row:
            return envelope(False, "Không tìm thấy audio reference thuộc collection hiện tại.", status_name="guarded", error_code="WEB_MEDIA_ITEM_NOT_FOUND")
        conn.execute("DELETE FROM web_media_items WHERE id=? AND collection_id=? AND account_id=?", (item_id, collection_id, account_id))
        revision = _increment_item_revision(conn, collection=collection, account_id=account_id, action="item_detached", request=request, account=account, target=item_id, detail="asset_remains_in_vault=yes")
        return envelope(
            True,
            "Đã gỡ audio reference khỏi collection. Tệp gốc vẫn nằm nguyên trong Asset Vault.",
            data={
                "item_id": item_id,
                "collection_id": collection_id,
                "revision": revision,
                "execution": "authoring_only",
                "delivery": "asset_vault_attachment_only",
            },
            status_name="draft",
        )

    return _idempotent(f"web-media-workspace:{account_id}:collection:{collection_id}:item:{item_id}:detach", account_id, key, fingerprint, operation)


@router.get("/events")
async def media_workspace_events(limit: int = 40, account: dict = Depends(require_account)):
    _require_enabled()
    bounded = max(1, min(int(limit), MAX_EVENT_LIMIT))
    with read_transaction() as conn:
        rows = conn.execute(
            """SELECT id, collection_id, action, revision, created_at
               FROM web_media_events WHERE account_id=? ORDER BY created_at DESC, id DESC LIMIT ?""",
            (str(account["id"]), bounded),
        ).fetchall()
    return envelope(
        True,
        "Đã tải hoạt động Audio Library & Briefing riêng tư.",
        data={"items": [{"id": str(row[0]), "collection_id": str(row[1]), "action": str(row[2]), "revision": int(row[3]), "created_at": str(row[4])} for row in rows]},
        status_name="read_only",
    )

"""Web realtime usage/receipt projection; callers own BEGIN IMMEDIATE and I/O."""
import json

_TABLE = "realtime_translate_projection_events"
_INDEX = "idx_realtime_translate_projection_pending_receipt"


def _require_nonempty_str(value, name):
    if not isinstance(value, str) or not value:
        raise ValueError(f"{name} must be a non-empty string")


def _require_nonneg_int(value, name):
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise ValueError(f"{name} must be a non-negative integer")


def _dumps(obj):
    return json.dumps(obj, separators=(",", ":"), allow_nan=False)


def _clone_json(obj):
    return json.loads(json.dumps(obj, allow_nan=False))


def ensure(conn):
    conn.execute(
        f"CREATE TABLE IF NOT EXISTS {_TABLE} ("
        "session_id TEXT NOT NULL, event_key TEXT NOT NULL, "
        "kind TEXT NOT NULL, state TEXT NOT NULL, "
        "payload_json TEXT NOT NULL, PRIMARY KEY (session_id, event_key))"
    )
    conn.execute(
        f"CREATE UNIQUE INDEX IF NOT EXISTS {_INDEX} "
        f"ON {_TABLE} (session_id) WHERE kind = 'receipt' AND state = 'pending'"
    )


def bootstrap(conn, sid, *, settled_xu=0, settled_blocks=0, unbilled_chars=0,
              bridge_ok=0, covered_through=0):
    _require_nonempty_str(sid, "sid")
    for name, value in (("settled_xu", settled_xu), ("settled_blocks", settled_blocks),
                        ("unbilled_chars", unbilled_chars), ("bridge_ok", bridge_ok),
                        ("covered_through", covered_through)):
        _require_nonneg_int(value, name)
    existing = conn.execute(
        f"SELECT 1 FROM {_TABLE} WHERE session_id = ? AND event_key = 'baseline'",
        (sid,),
    ).fetchone()
    if existing is not None:
        return
    baseline = {
        "settled_xu": settled_xu, "settled_blocks": settled_blocks,
        "bridge_ok": bridge_ok, "covered_through": covered_through,
    }
    conn.execute(
        f"INSERT INTO {_TABLE} (session_id, event_key, kind, state, payload_json) "
        "VALUES (?, 'baseline', 'baseline', 'active', ?)", (sid, _dumps(baseline)),
    )
    if unbilled_chars > 0:
        legacy = {"sequence_start": 0, "sequence_end": 0,
                  "char_count": unbilled_chars, "bridge_ok": 0}
        conn.execute(
            f"INSERT INTO {_TABLE} (session_id, event_key, kind, state, payload_json) "
            "VALUES (?, 'usage:legacy', 'usage', 'recorded', ?)", (sid, _dumps(legacy)),
        )


def record_usage(conn, sid, key, *, sequence_start, sequence_end, char_count):
    _require_nonempty_str(sid, "sid")
    _require_nonempty_str(key, "key")
    for name, value in (("sequence_start", sequence_start), ("sequence_end", sequence_end),
                        ("char_count", char_count)):
        _require_nonneg_int(value, name)
    if sequence_start < 1 or sequence_end < sequence_start:
        raise ValueError("sequence range must be positive and ordered")
    baseline_row = conn.execute(
        f"SELECT payload_json FROM {_TABLE} WHERE session_id = ? AND event_key = 'baseline'",
        (sid,),
    ).fetchone()
    if baseline_row is None:
        raise ValueError("baseline does not exist for session")
    boundary = json.loads(baseline_row[0]).get("covered_through", 0)
    usage_key = "usage:" + key
    payload = {"sequence_start": sequence_start, "sequence_end": sequence_end,
               "char_count": char_count, "bridge_ok": 1}
    existing = conn.execute(
        f"SELECT payload_json FROM {_TABLE} WHERE session_id = ? AND event_key = ?",
        (sid, usage_key),
    ).fetchone()
    if existing is not None:
        if json.loads(existing[0]) == payload:
            return
        raise ValueError(f"conflicting payload for {usage_key}")
    if sequence_end <= boundary:
        return
    if sequence_start <= boundary < sequence_end:
        raise ValueError("sequence range crosses legacy coverage boundary")
    for (other_json,) in conn.execute(
        f"SELECT payload_json FROM {_TABLE} "
        "WHERE session_id = ? AND kind = 'usage' AND event_key != 'usage:legacy'", (sid,),
    ).fetchall():
        other = json.loads(other_json)
        if sequence_start <= other["sequence_end"] and other["sequence_start"] <= sequence_end:
            raise ValueError("sequence range overlaps existing usage")
    conn.execute(
        f"INSERT INTO {_TABLE} (session_id, event_key, kind, state, payload_json) "
        "VALUES (?, ?, 'usage', 'recorded', ?)", (sid, usage_key, _dumps(payload)),
    )


def _compute_state(conn, sid):
    totals = {"settled_xu": 0, "settled_blocks": 0, "unbilled_chars": 0, "bridge_ok": 0}
    usages, covered, acknowledged = {}, set(), {}
    pending = None
    for key, kind, state, encoded in conn.execute(
        f"SELECT event_key, kind, state, payload_json FROM {_TABLE} WHERE session_id = ?",
        (sid,),
    ).fetchall():
        payload = json.loads(encoded)
        if kind == "baseline":
            for field in ("settled_xu", "settled_blocks", "bridge_ok"):
                totals[field] += payload[field]
        elif kind == "usage":
            usages[key] = payload
            totals["bridge_ok"] += payload["bridge_ok"]
        elif kind == "receipt" and state == "pending":
            pending = (key, payload)
        elif kind == "receipt" and state == "acknowledged":
            acknowledged[key] = payload
            totals["settled_xu"] += payload["actual_amount_xu"]
            totals["settled_blocks"] += payload["request"]["block_count"]
            covered.update(payload["covered_usage_keys"])
    totals["unbilled_chars"] = sum(
        value["char_count"] for key, value in usages.items() if key not in covered)
    return totals, usages, covered, pending, acknowledged


def project(conn, sid):
    _require_nonempty_str(sid, "sid")
    return _compute_state(conn, sid)[0]


def prepare(conn, sid, request):
    _require_nonempty_str(sid, "sid")
    if not isinstance(request, dict):
        raise ValueError("request must be a dict")
    clean = _clone_json(request)
    key = clean.get("idempotency_key")
    _require_nonempty_str(key, "request.idempotency_key")
    for field in ("char_count", "block_count"):
        _require_nonneg_int(clean.get(field), f"request.{field}")
    totals, usages, covered, pending, acknowledged = _compute_state(conn, sid)
    receipt_key = "receipt:" + key
    stored = (pending[1]["request"] if pending and pending[0] == receipt_key
              else acknowledged.get(receipt_key, {}).get("request"))
    if stored is not None:
        if json.dumps(stored, sort_keys=True) != json.dumps(clean, sort_keys=True):
            raise ValueError("conflicting request for existing idempotency_key")
        return _clone_json(stored)
    if pending is not None:
        return _clone_json(pending[1]["request"])
    if clean["char_count"] != totals["unbilled_chars"]:
        raise ValueError("request char_count must equal unbilled_chars")
    payload = {"request": clean, "covered_usage_keys": sorted(
        key for key in usages if key not in covered)}
    conn.execute(
        f"INSERT INTO {_TABLE} (session_id, event_key, kind, state, payload_json) "
        "VALUES (?, ?, 'receipt', 'pending', ?)", (sid, receipt_key, _dumps(payload)),
    )
    return _clone_json(clean)


def acknowledge(conn, sid, key, *, amount_xu):
    _require_nonempty_str(sid, "sid")
    _require_nonempty_str(key, "key")
    _require_nonneg_int(amount_xu, "amount_xu")
    receipt_key = "receipt:" + key
    row = conn.execute(
        f"SELECT state, payload_json FROM {_TABLE} "
        "WHERE session_id = ? AND event_key = ? AND kind = 'receipt'", (sid, receipt_key),
    ).fetchone()
    if row is None:
        raise ValueError("unknown receipt key")
    state, encoded = row
    payload = json.loads(encoded)
    if state == "acknowledged":
        if payload.get("actual_amount_xu") != amount_xu:
            raise ValueError("conflicting amount_xu for acknowledged receipt")
        return project(conn, sid)
    if state != "pending":
        raise ValueError("unexpected receipt state")
    covered = _compute_state(conn, sid)[2]
    if any(key in covered for key in payload["covered_usage_keys"]):
        raise ValueError("usage already acknowledged")
    payload["actual_amount_xu"] = amount_xu
    cursor = conn.execute(
        f"UPDATE {_TABLE} SET state = 'acknowledged', payload_json = ? "
        "WHERE session_id = ? AND event_key = ? AND kind = 'receipt' AND state = 'pending'",
        (_dumps(payload), sid, receipt_key),
    )
    if cursor.rowcount != 1:
        raise ValueError("failed to acknowledge pending receipt")
    return project(conn, sid)

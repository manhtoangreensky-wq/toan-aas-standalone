"""SQLite projection protocol: coverage, exact-body replay and caller atomicity."""
import json
import sqlite3

import pytest

import copyfast_realtime_projection as projection


def request(key="key-1", chars=31):
    return {"idempotency_key": key, "char_count": chars, "block_count": 1,
            "is_final": False, "actor_id": "synthetic-owner"}


def seed(conn):
    projection.ensure(conn)
    projection.bootstrap(conn, "session")
    projection.record_usage(conn, "session", "segment-20",
                            sequence_start=1, sequence_end=20, char_count=31)


@pytest.mark.parametrize("acknowledged", [False, True])
def test_same_receipt_cannot_change_json_boolean_type(tmp_path, acknowledged):
    with sqlite3.connect(tmp_path / "projection.sqlite") as conn:
        seed(conn)
        projection.prepare(conn, "session", request())
        if acknowledged:
            projection.acknowledge(conn, "session", "key-1", amount_xu=7)
        changed = request()
        changed["is_final"] = 0
        with pytest.raises(ValueError):
            projection.prepare(conn, "session", changed)


def test_usage_conflicts_and_legacy_boundary_never_double_count(tmp_path):
    with sqlite3.connect(tmp_path / "projection.sqlite") as conn:
        projection.ensure(conn)
        projection.bootstrap(conn, "session", unbilled_chars=40, bridge_ok=3,
                             covered_through=20)
        projection.record_usage(conn, "session", "historical", sequence_start=1,
                                sequence_end=20, char_count=40)
        projection.record_usage(conn, "session", "new", sequence_start=21,
                                sequence_end=40, char_count=9)
        projection.record_usage(conn, "session", "new", sequence_start=21,
                                sequence_end=40, char_count=9)
        for key, start, end, chars in (("new", 21, 40, 10), ("overlap", 20, 21, 9)):
            with pytest.raises(ValueError):
                projection.record_usage(conn, "session", key, sequence_start=start,
                                        sequence_end=end, char_count=chars)
        assert projection.project(conn, "session") == {
            "settled_xu": 0, "settled_blocks": 0, "unbilled_chars": 49, "bridge_ok": 4,
        }


def test_ensure_and_all_mutations_rollback_with_caller_transaction(tmp_path):
    conn = sqlite3.connect(tmp_path / "projection.sqlite")
    try:
        conn.execute("BEGIN IMMEDIATE")
        seed(conn)
        projection.prepare(conn, "session", request())
        projection.acknowledge(conn, "session", "key-1", amount_xu=7)
        assert conn.in_transaction
        conn.rollback()
        assert conn.execute(
            "SELECT COUNT(*) FROM sqlite_master WHERE "
            "name='realtime_translate_projection_events'"
        ).fetchone()[0] == 0
        assert conn.execute("SELECT 1").fetchone()[0] == 1
    finally:
        conn.close()


def test_two_connections_lock_before_prepare_and_replay_identical_request_bytes(tmp_path):
    first = sqlite3.connect(tmp_path / "projection.sqlite")
    second = sqlite3.connect(tmp_path / "projection.sqlite", timeout=0)
    try:
        with first:
            seed(first)
        first.execute("BEGIN IMMEDIATE")
        original = projection.prepare(first, "session", request())
        with pytest.raises(sqlite3.OperationalError, match="locked"):
            second.execute("BEGIN IMMEDIATE")
        first.commit()
        second.execute("BEGIN IMMEDIATE")
        projection.record_usage(second, "session", "new", sequence_start=21,
                                sequence_end=40, char_count=9)
        replay = projection.prepare(second, "session", request("new-key", chars=40))
        second.commit()
        encode = lambda value: json.dumps(
            value, separators=(",", ":"), ensure_ascii=False,
        ).encode("utf-8")
        assert encode(replay) == encode(original) == encode(request())
        with second:
            assert projection.acknowledge(
                second, "session", "key-1", amount_xu=7,
            )["unbilled_chars"] == 9
        with first:
            assert projection.acknowledge(
                first, "session", "key-1", amount_xu=7,
            )["settled_xu"] == 7
    finally:
        first.close()
        second.close()

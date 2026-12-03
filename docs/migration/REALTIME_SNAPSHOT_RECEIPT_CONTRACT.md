# Web realtime snapshot/receipt storage boundary

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
BASE=baed92da19ddf663e7f0fb226e0c25cd17265864.
Candidate only: deployment/live acceptance must be recorded separately.

## Ownership and additive migration

`copyfast_realtime_projection.ensure(conn)` is the idempotent Web-owned
migration, invoked inside existing caller `BEGIN IMMEDIATE`. It adds:

- `realtime_translate_projection_events`:
  `session_id,event_key,kind,state,payload_json`, all TEXT NOT NULL,
  primary key `(session_id,event_key)`.
- One partial unique index on `session_id` where kind=receipt/state=pending.

No existing table/column is dropped, renamed or rewritten. No production
migration has been run for this candidate. No new service/package/ENV required.
The repository defines schema in Python; the generic CRUD matrix script has no
supported source for that schema and was not treated as a full inventory.

Focused CRUD:

| Data | Create/update | Read | Delete |
|---|---|---|---|
| Existing realtime session | Persist; atomic ack projection | Loader/export/settlement | None in this patch |
| Projection baseline/usage | Bootstrap/record success once | Project/prepare | None |
| Frozen receipt intent | Prepare; acknowledged amount once | Natural replay/project | None |
| Canonical Bot ledger/wallet | Existing Bot endpoint only; unchanged policy | Existing response | No new mutation path |

Baseline is taken from the locked pre-contribution session row, never RAM
after adding the newest turn. Existing unbilled scalar is opaque legacy usage;
last_processed_seq is its historical coverage boundary. Fully historical ranges
add nothing, partial overlap conflicts, distinct overlapping contributions fail
closed. No transcript/audio is stored in this coordination table.

## Commit, POST and ACK

Build a detached progress snapshot; commit usage and snapshot together before
advancing live success/ACK. A failed write cannot leak advanced RAM through the
failure finalizer and become a false legacy boundary.

Prepare the exact existing canonical request and covered usage keys before
network. Pending request bytes/key survive restart/ack rollback. Same key with
different JSON body/type conflicts; new candidate while pending reuses stored
intent. The SQLite lock is released before POST.

ACK stores the actual returned amount once; projection is baseline plus unique
acknowledged receipts, with only their frozen usage covered. Concurrent later
usage remains unbilled. Ordinary snapshots cannot reset this projection.
No price/rate/model/provider/endpoint/idempotency-key-format change.

Final Stop may replay one pending intent and settle at most one distinct tail.
Remaining block debt uses existing consumed minus acknowledged settled blocks.
Failed tail stays pending; no automatic third call in WebSocket finalizers.
Explicit subsequent owned Stop may naturally replay the same pending request.
`settlement_pending` distinguishes stopped capture from fully acknowledged usage.

## Rollout and recovery

Use standard exact-SHA Web-only pipeline after tests/CI and scope checks.
Do not combine unreviewed engine/provider delta or modify Bot/worker.
Verify source/runtime SHA, systemd services, NRestarts and health separately.
Do not infer LIVE from merge/HTTP200.

Keep the additive table on rollback; do not delete/recompute receipts or modify
canonical balances. Before reverting to code that cannot understand these rows,
inspect pending/active realtime sessions and coordinate an authorized safe
stop/recovery. No automatic destructive migration or blind rollback is supplied.

Full interpretation quality, common-clock latency, audio controls, extension
parity, 10-minute stability and real receipt acceptance remain original gates.

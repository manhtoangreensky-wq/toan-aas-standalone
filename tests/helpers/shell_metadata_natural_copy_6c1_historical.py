import hashlib
import json
import re
from pathlib import Path
from typing import Callable, Dict, List, Optional, Tuple

SHELL_METADATA_6C1_FAILURE_MESSAGE = "Unreviewed shell metadata 6c1 history"
SHELL_METADATA_6C1_SPEC_ID = "SHELL-METADATA-NATURAL-COPY-6C1"
SHELL_METADATA_6C1_BASE_SHA = "fb60c059c42465a2a4f0cc065ad0b70c26697e64"
SHELL_METADATA_6C1_FIXTURE_LF_SHA256 = "0a74b0c8a20744bd11ce8292c9c16aca5627e5a55005c1589dfd640a20cf40a0"

DEFAULT_FIXTURE_PATH = Path(__file__).resolve().parent.parent / "fixtures" / "shell-metadata-natural-copy-6c1-history.json"
FILE_META_PINS = {
    "copyfast_pages.py": {
        "before_lf_sha256": "d6d14b517d054a6b27fe1f9a369f3a5c2e22258d125d8f541b60f6b45f99e76b",
        "after_lf_sha256": "a5d03412a4c72bb4df574b020a15c95e4f6ad7e3c08cf618b6c88192fd10fb38",
    },
    "static/portal/portal.js": {
        "before_lf_sha256": "dc7eb001283c901ceb6556732f3794aa1539fea45788820c74e9bd47f7f74d5d",
        "after_lf_sha256": "cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602",
    },
}
EXPECTED_RECORDS = (
    [(f"titles-{i:02d}", "copyfast_pages.py") for i in range(1, 36)]
    + [(f"descriptions-{i:02d}", "copyfast_pages.py") for i in range(1, 20)]
    + [("title-consumer-01", "static/portal/portal.js")]
)
HEX64_RE = re.compile(r"\A[0-9a-f]{64}\Z")
ROOT_KEYS = {"spec_id", "base_sha", "files", "records"}
META_KEYS = {"before_lf_sha256", "after_lf_sha256"}
RECORD_KEYS = {"id", "file", "before", "after", "before_sha256", "after_sha256"}
RecordTuple = Tuple[str, str, str, str, bool]


def _fail() -> ValueError:
    return ValueError(SHELL_METADATA_6C1_FAILURE_MESSAGE)

def _sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def _reject_constant(_: str) -> None:
    raise _fail()


def _no_duplicate_keys(pairs: List[Tuple[str, object]]) -> Dict[str, object]:
    obj: Dict[str, object] = {}
    for key, value in pairs:
        if key in obj:
            raise _fail()
        obj[key] = value
    return obj


def _parse_and_validate_fixture(raw_bytes: bytes, expected_lf_sha256: str) -> Dict[str, List[RecordTuple]]:
    try:
        raw_text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise _fail() from exc
    if _sha256_bytes(raw_text.replace("\r\n", "\n").encode("utf-8")) != expected_lf_sha256:
        raise _fail()
    try:
        data = json.loads(raw_text, object_pairs_hook=_no_duplicate_keys, parse_constant=_reject_constant)
    except (json.JSONDecodeError, RecursionError) as exc:
        raise _fail() from exc
    if not isinstance(data, dict) or set(data.keys()) != ROOT_KEYS:
        raise _fail()
    if data["spec_id"] != SHELL_METADATA_6C1_SPEC_ID or data["base_sha"] != SHELL_METADATA_6C1_BASE_SHA:
        raise _fail()
    files = data["files"]
    if not isinstance(files, dict) or set(files.keys()) != set(FILE_META_PINS.keys()):
        raise _fail()
    for fname, pin in FILE_META_PINS.items():
        meta = files[fname]
        if not isinstance(meta, dict) or set(meta.keys()) != META_KEYS or meta != pin:
            raise _fail()
    records = data["records"]
    if not isinstance(records, list) or len(records) != len(EXPECTED_RECORDS):
        raise _fail()
    by_file: Dict[str, List[RecordTuple]] = {"copyfast_pages.py": [], "static/portal/portal.js": []}
    for rec, (exp_id, exp_file) in zip(records, EXPECTED_RECORDS):
        if not isinstance(rec, dict) or set(rec.keys()) != RECORD_KEYS or rec["id"] != exp_id or rec["file"] != exp_file:
            raise _fail()
        before, after, bsha, asha = rec["before"], rec["after"], rec["before_sha256"], rec["after_sha256"]
        if not isinstance(before, str) or not isinstance(after, str) or not before or not after:
            raise _fail()
        if before == after or "\r" in before or "\r" in after:
            raise _fail()
        if not isinstance(bsha, str) or not isinstance(asha, str) or not HEX64_RE.fullmatch(bsha) or not HEX64_RE.fullmatch(asha):
            raise _fail()
        if _sha256_bytes(before.encode("utf-8")) != bsha or _sha256_bytes(after.encode("utf-8")) != asha:
            raise _fail()
        by_file[exp_file].append((before, before.replace("\n", "\r\n"), after, after.replace("\n", "\r\n"), "\n" in after))
    return by_file


def _find_all_positions(source: str, needle: str) -> List[int]:
    positions: List[int] = []
    start = 0
    while True:
        idx = source.find(needle, start)
        if idx == -1:
            return positions
        positions.append(idx)
        start = idx + 1


def _invert_file_source(source: str, records: List[RecordTuple]) -> str:
    total_matches = 0
    chosen: List[Tuple[int, int, str]] = []
    for before, before_crlf, after, after_crlf, has_nl in records:
        matches: List[Tuple[int, int, str]] = []
        crlf_ranges: List[Tuple[int, int]] = []
        if has_nl:
            for pos in _find_all_positions(source, after_crlf):
                end = pos + len(after_crlf)
                crlf_ranges.append((pos, end))
                matches.append((pos, end, before_crlf))
        for pos in _find_all_positions(source, after):
            end = pos + len(after)
            if after.startswith("\n") and pos > 0 and source[pos - 1] == "\r":
                continue
            if any(cs <= pos and end <= ce for cs, ce in crlf_ranges):
                continue
            matches.append((pos, end, before))
        total_matches += len(matches)
        if len(matches) == 1:
            chosen.append(matches[0])
    if total_matches == 0:
        return source
    if len(chosen) != len(records) or total_matches != len(records):
        raise _fail()
    chosen.sort(key=lambda item: (item[0], item[1]))
    for idx in range(1, len(chosen)):
        if chosen[idx][0] < chosen[idx - 1][1]:
            raise _fail()
    out = source
    for start, end, replacement in reversed(chosen):
        out = out[:start] + replacement + out[end:]
    return out


def create_shell_metadata_natural_copy_6c1_historical_inverter(
    fixture_path: Path = DEFAULT_FIXTURE_PATH,
    expected_lf_sha256: str = SHELL_METADATA_6C1_FIXTURE_LF_SHA256,
) -> Callable[[str, str], str]:
    """Create a historical inverter pinned to a fixture path and expected LF SHA-256."""
    if not isinstance(expected_lf_sha256, str) or not HEX64_RE.fullmatch(expected_lf_sha256):
        raise _fail()
    if not isinstance(fixture_path, (Path, str)):
        raise _fail()
    path = Path(fixture_path)
    cached_raw: Optional[bytes] = None
    cached_by_file: Optional[Dict[str, List[RecordTuple]]] = None

    def _invert(source: str, file: str) -> str:
        nonlocal cached_raw, cached_by_file
        if not isinstance(source, str) or not isinstance(file, str):
            raise TypeError(SHELL_METADATA_6C1_FAILURE_MESSAGE)
        if file not in FILE_META_PINS:
            return source
        try:
            raw_bytes = path.read_bytes()
        except OSError as exc:
            raise _fail() from exc
        if cached_raw is None or raw_bytes != cached_raw:
            cached_raw = cached_by_file = None
            cached_by_file = _parse_and_validate_fixture(raw_bytes, expected_lf_sha256)
            cached_raw = raw_bytes
        return _invert_file_source(source, cached_by_file[file])

    return _invert


_DEFAULT_INVERTER = create_shell_metadata_natural_copy_6c1_historical_inverter()


def shell_metadata_natural_copy_6c1_historical_source(source: str, file: str) -> str:
    """Revert reviewed 6C1 shell metadata blocks back to BASE before-blocks."""
    return _DEFAULT_INVERTER(source, file)

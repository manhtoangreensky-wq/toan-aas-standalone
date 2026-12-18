from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers import landing_customer_natural_historical as helper
from tests.helpers import recovery_natural_historical as recovery_helper
from tests.helpers import step6_closure_historical as step6_helper

ROOT = Path(__file__).resolve().parents[1]
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "landing-customer-natural-copy.json"
TARGET_FILE = helper.LANDING_NATURAL_TARGET_FILE


class _StrSub(str):
    pass


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _parse_landing_locales(source_lf: str) -> dict[str, list[tuple[str, str]]]:
    match = re.search(r"  const LANDING_MESSAGES = \{\n([\s\S]*?)\n  \};", source_lf)
    if match is None:
        raise AssertionError("missing LANDING_MESSAGES block")
    body = match.group(1)
    locales: dict[str, list[tuple[str, str]]] = {}
    for loc in ("vi", "en", "zh"):
        loc_match = re.search(rf"    {loc}: (\{{[\s\S]*?\n    \}})(?:,|\s*$)", body)
        if loc_match is None:
            raise AssertionError(f"missing locale {loc} in LANDING_MESSAGES")
        pairs = json.loads(loc_match.group(1), object_pairs_hook=list)
        locales[loc] = [(str(k), str(v)) for k, v in pairs]
    return locales


def _build_postimage_lf(base_lf: str, rows: list[dict[str, str]]) -> str:
    lines = base_lf.split("\n")
    ranges = helper._parse_landing_locale_ranges(lines)
    for row in rows:
        key_lit = json.dumps(row["key"], ensure_ascii=False)
        old_lit = json.dumps(row["old"], ensure_ascii=False)
        new_lit = json.dumps(row["new"], ensure_ascii=False)
        old_line = f"      {key_lit}: {old_lit},"
        new_line = f"      {key_lit}: {new_lit},"
        start, end = ranges[row["locale"]]
        hits = [idx for idx in range(start + 1, end) if lines[idx] == old_line]
        if len(hits) != 1:
            raise AssertionError(f"expected single BASE line for {row['locale']}.{row['key']}")
        lines[hits[0]] = new_line
    return "\n".join(lines)


class TestLandingCustomerNaturalCopyHistorical(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.raw_fixture_bytes = FIXTURE_PATH.read_bytes()
        cls.fixture_lf = cls.raw_fixture_bytes.decode("utf-8").replace("\r\n", "\n")
        cls.fixture = json.loads(cls.fixture_lf)
        cls.git_base_lf = subprocess.check_output(
            ["git", "show", f"{helper.LANDING_NATURAL_BASE_SHA}:{TARGET_FILE}"],
            cwd=ROOT,
        ).decode("utf-8").replace("\r\n", "\n")
        # LNC historical-after input after peeling the later RECOVERY-NATURAL-COPY stage.
        cls.physical_raw = recovery_helper.recovery_natural_historical_source(
            (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
            TARGET_FILE,
        )
        cls.physical_lf = cls.physical_raw.replace("\r\n", "\n")

    def test_current_source_all_78_values_92_keys_and_protected_copy(self) -> None:
        curr_locales = _parse_landing_locales(self.physical_lf)
        base_locales = _parse_landing_locales(self.git_base_lf)
        self.assertEqual(list(curr_locales.keys()), ["vi", "en", "zh"])
        for loc in ("vi", "en", "zh"):
            curr_pairs = curr_locales[loc]
            base_pairs = base_locales[loc]
            self.assertEqual(len(curr_pairs), 92)
            self.assertEqual([k for k, _ in curr_pairs], [k for k, _ in base_pairs])
            curr_map = dict(curr_pairs)
            base_map = dict(base_pairs)

            loc_rows = [r for r in self.fixture["rows"] if r["locale"] == loc]
            self.assertEqual(len(loc_rows), 26)
            for row in loc_rows:
                actual = curr_map[row["key"]]
                self.assertEqual(actual, row["new"], f"{loc}.{row['key']} must match accepted copy")
                self.assertNotEqual(actual, row["old"], f"{loc}.{row['key']} must differ from BASE")
                if loc == "vi":
                    self.assertNotRegex(actual, r"(?i)\b(?:signed|session|ownership|browser|provider|webhook|payos|adapter|engine|capability|fabricated|ledger)\b|phiên đăng nhập|quyền sở hữu|trình duyệt|hệ thống xử lý|nhà cung cấp|sổ ghi Xu|gọi lại từ PayOS|đường dẫn tạm thời đã ký|trạng thái hoàn tất giả|dựng giả|chuyển cảnh")
                elif loc == "en":
                    self.assertNotRegex(actual, r"[\u00C0-\u024F]")
                    self.assertNotRegex(actual, r"(?i)signed session|ownership check|payos|xu ledgers|provider secrets|signed url|fabricated|web-app-owned|web authoring|web audit|replay motion|adapter|guarded connection")
                else:
                    self.assertNotRegex(actual, r"已验证|所有权|操作记录|服务商密钥|回调通知|账本|伪造|限时安全链接|重播动效|受保护的连接")

            for protected_key in ("landing.hero.title", "landing.hero.titleEmphasis", "landing.workflow.body", "landing.proof.companionOptional"):
                self.assertEqual(curr_map[protected_key], base_map[protected_key])
            self.assertIn("Telegram", curr_map["landing.trust.body"])
            self.assertIn("Telegram", curr_map["landing.trust.workspace.body"])

    def test_current_source_exact_full_file_diff_and_inversion(self) -> None:
        self.assertEqual(_sha256_hex(self.git_base_lf), helper.LANDING_NATURAL_BEFORE_LF_SHA256)
        self.assertEqual(_sha256_hex(self.physical_lf), helper.LANDING_NATURAL_AFTER_LF_SHA256)
        base_block = re.search(r"  const LANDING_MESSAGES = \{[\s\S]*?\n  \};", self.git_base_lf)
        phys_block = re.search(r"  const LANDING_MESSAGES = \{[\s\S]*?\n  \};", self.physical_lf)
        self.assertIsNotNone(base_block)
        self.assertIsNotNone(phys_block)
        self.assertEqual(_sha256_hex(base_block.group(0)), helper.LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256)
        self.assertEqual(_sha256_hex(phys_block.group(0)), helper.LANDING_NATURAL_AFTER_BLOCK_LF_SHA256)

        base_lines = self.git_base_lf.split("\n")
        curr_lines = self.physical_lf.split("\n")
        self.assertEqual(len(curr_lines), len(base_lines))
        changed = [(idx, b, c) for idx, (b, c) in enumerate(zip(base_lines, curr_lines)) if b != c]
        self.assertEqual(len(changed), 78)

        ranges = helper._parse_landing_locale_ranges(curr_lines)
        expected_pairs = []
        for row in self.fixture["rows"]:
            key_lit = json.dumps(row["key"], ensure_ascii=False)
            old_lit = json.dumps(row["old"], ensure_ascii=False)
            new_lit = json.dumps(row["new"], ensure_ascii=False)
            expected_pairs.append((row["locale"], f"      {key_lit}: {old_lit},", f"      {key_lit}: {new_lit},"))
        actual_pairs = []
        for idx, b, c in changed:
            loc = next((name for name, (s, e) in ranges.items() if s < idx < e), None)
            self.assertIsNotNone(loc)
            actual_pairs.append((loc, b, c))
        self.assertEqual(actual_pairs, expected_pairs)

        self.assertEqual(helper.apply_landing_customer_natural_historical(self.physical_lf, TARGET_FILE), self.git_base_lf)
        self.assertEqual(step6_helper.apply_step6_closure_historical(self.physical_lf, TARGET_FILE), self.git_base_lf)
        expected_raw_base = self.git_base_lf.replace("\n", "\r\n") if "\r\n" in self.physical_raw else self.git_base_lf
        self.assertEqual(helper.apply_landing_customer_natural_historical(self.physical_raw, TARGET_FILE), expected_raw_base)

    def test_fixture_sha_roundtrip_idempotence_foreign_paths_and_types(self) -> None:
        self.assertEqual(_sha256_hex(self.fixture_lf), helper.LANDING_NATURAL_FIXTURE_LF_SHA256)
        post_lf = _build_postimage_lf(self.git_base_lf, self.fixture["rows"])
        self.assertEqual(_sha256_hex(post_lf), helper.LANDING_NATURAL_AFTER_LF_SHA256)
        self.assertEqual(helper.apply_landing_customer_natural_historical(post_lf, TARGET_FILE), self.git_base_lf)
        self.assertEqual(step6_helper.apply_step6_closure_historical(post_lf, TARGET_FILE), self.git_base_lf)

        post_crlf = post_lf.replace("\n", "\r\n")
        base_crlf = self.git_base_lf.replace("\n", "\r\n")
        self.assertEqual(helper.apply_landing_customer_natural_historical(post_crlf, TARGET_FILE), base_crlf)
        self.assertEqual(step6_helper.apply_step6_closure_historical(post_crlf, TARGET_FILE), base_crlf)

        mixed_outer_eol = post_lf.replace("\n", "\r\n", 1)
        self.assertNotEqual(mixed_outer_eol, post_lf)
        self.assertEqual(helper.apply_landing_customer_natural_historical(mixed_outer_eol, TARGET_FILE), self.git_base_lf.replace("\n", "\r\n", 1))

        base_block_m = re.search(r"  const LANDING_MESSAGES = \{[\s\S]*?\n  \};", self.git_base_lf)
        post_block_m = re.search(r"  const LANDING_MESSAGES = \{[\s\S]*?\n  \};", post_lf)
        self.assertIsNotNone(base_block_m)
        self.assertIsNotNone(post_block_m)
        base_block_lf, post_block_lf = base_block_m.group(0), post_block_m.group(0)
        orig_prefix, orig_suffix = post_lf[: post_block_m.start()], post_lf[post_block_m.end() :]
        mutated_suffix = orig_suffix.replace(
            '"dashboard.summary.kicker": "TOAN AAS / Không gian làm việc",',
            '"dashboard.summary.kicker": "HISTORICAL-OUTSIDE-STAGE",',
            1,
        )
        self.assertNotEqual(mutated_suffix, orig_suffix)
        foreign_prefix = f"/* foreign crlf */\r\n/* foreign lf */\n{orig_prefix}"
        foreign_suffix = f"{mutated_suffix}\n/* foreign tail crlf */\r\n"

        wrapped_lf = foreign_prefix + post_block_lf + foreign_suffix
        inv_wrapped_lf = helper.apply_landing_customer_natural_historical(wrapped_lf, TARGET_FILE)
        self.assertEqual(inv_wrapped_lf, foreign_prefix + base_block_lf + foreign_suffix)
        self.assertEqual(inv_wrapped_lf[: len(foreign_prefix)], foreign_prefix)
        self.assertEqual(inv_wrapped_lf[-len(foreign_suffix) :], foreign_suffix)
        self.assertEqual(inv_wrapped_lf[len(foreign_prefix) : -len(foreign_suffix)], base_block_lf)
        self.assertEqual(step6_helper.apply_step6_closure_historical(wrapped_lf, TARGET_FILE), foreign_prefix + base_block_lf + foreign_suffix)

        base_block_crlf = base_block_lf.replace("\n", "\r\n")
        wrapped_crlf = foreign_prefix + post_block_lf.replace("\n", "\r\n") + foreign_suffix
        inv_wrapped_crlf = helper.apply_landing_customer_natural_historical(wrapped_crlf, TARGET_FILE)
        self.assertEqual(inv_wrapped_crlf, foreign_prefix + base_block_crlf + foreign_suffix)
        self.assertEqual(inv_wrapped_crlf[: len(foreign_prefix)], foreign_prefix)
        self.assertEqual(inv_wrapped_crlf[-len(foreign_suffix) :], foreign_suffix)
        self.assertEqual(inv_wrapped_crlf[len(foreign_prefix) : -len(foreign_suffix)], base_block_crlf)

        self.assertEqual(helper.apply_landing_customer_natural_historical(self.git_base_lf, TARGET_FILE), self.git_base_lf)
        self.assertEqual(helper.apply_landing_customer_natural_historical(base_crlf, TARGET_FILE), base_crlf)
        inv_once = helper.apply_landing_customer_natural_historical(post_lf, TARGET_FILE)
        self.assertEqual(helper.apply_landing_customer_natural_historical(inv_once, TARGET_FILE), self.git_base_lf)

        for foreign in ("static/portal/portal.js", "static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal-auth.js"):
            self.assertEqual(helper.apply_landing_customer_natural_historical(post_lf, foreign), post_lf)
        r0 = self.fixture["rows"][0]
        r0_line = f'      {json.dumps(r0["key"], ensure_ascii=False)}: {json.dumps(r0["new"], ensure_ascii=False)},'
        self.assertEqual(helper.apply_landing_customer_natural_historical(r0_line, "static/portal/portal-auth.js"), r0_line)
        self.assertEqual(helper.apply_landing_customer_natural_historical("", TARGET_FILE), "")
        self.assertEqual(helper.apply_landing_customer_natural_historical("const unrelated = 1;\n", TARGET_FILE), "const unrelated = 1;\n")
        self.assertEqual(helper.apply_landing_customer_natural_historical("const unrelated = 1;\r\n", TARGET_FILE), "const unrelated = 1;\r\n")

        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaises(TypeError):
                helper.apply_landing_customer_natural_historical(bad, TARGET_FILE)  # type: ignore[arg-type]
            with self.assertRaises(TypeError):
                helper.apply_landing_customer_natural_historical("x", bad)  # type: ignore[arg-type]
            with self.assertRaises(TypeError):
                step6_helper.apply_step6_closure_historical(bad, TARGET_FILE)  # type: ignore[arg-type]
            with self.assertRaises(TypeError):
                step6_helper.apply_step6_closure_historical("x", bad)  # type: ignore[arg-type]

    def test_fail_closed_negatives_and_malformed_fixture_cache_bypass(self) -> None:
        post_lf = _build_postimage_lf(self.git_base_lf, self.fixture["rows"])
        r0, r1 = self.fixture["rows"][0], self.fixture["rows"][1]
        r0_line = f'      {json.dumps(r0["key"], ensure_ascii=False)}: {json.dumps(r0["new"], ensure_ascii=False)},'
        r1_line = f'      {json.dumps(r1["key"], ensure_ascii=False)}: {json.dumps(r1["new"], ensure_ascii=False)},'
        fail_re = f"^{helper.LANDING_NATURAL_FAILURE_PREFIX}"

        block_match = re.search(r"  const LANDING_MESSAGES = \{[\s\S]*?\n  \};", post_lf)
        self.assertIsNotNone(block_match)
        negatives = (
            r0_line,
            _build_postimage_lf(self.git_base_lf, [r0]),
            _build_postimage_lf(self.git_base_lf, self.fixture["rows"][:77]),
            post_lf.replace(f"{r0_line}\n", "", 1),
            post_lf.replace(json.dumps(r0["new"], ensure_ascii=False), json.dumps(f'{r0["new"]} (edited)', ensure_ascii=False), 1),
            post_lf.replace(r0_line, f"{r0_line}\n{r0_line}", 1),
            f'{post_lf}\n// {json.dumps(r0["key"], ensure_ascii=False)}: {json.dumps(r0["new"], ensure_ascii=False)}\n',
            f'{self.git_base_lf}\n// {json.dumps(r0["key"], ensure_ascii=False)}: {json.dumps(r0["new"], ensure_ascii=False)}\n',
            f"{post_lf}\n{block_match.group(0)}\n",
            post_lf.replace(r0_line, "__ROW_SWAP__", 1).replace(r1_line, r0_line, 1).replace("__ROW_SWAP__", r1_line, 1),
            post_lf[: block_match.start()] + block_match.group(0).replace("    vi: {", "    __LOC_SWAP__: {", 1).replace("    en: {", "    vi: {", 1).replace("    __LOC_SWAP__: {", "    en: {", 1) + post_lf[block_match.end() :],
            post_lf.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "Biến ý tưởng thành quy trình nội dung mới.",', 1),
            post_lf.replace('"landing.workflow.body": "Chọn công cụ, chuẩn bị nội dung, rồi xem lại và lưu khi sẵn sàng.",', '"landing.workflow.body": "Edited.",', 1),
            post_lf.replace(f"{r0_line}\n", f"{r0_line}\r\n", 1),
            post_lf.replace(f"{r0_line}\n", f"{r0_line}\r", 1),
        )
        for bad_source in negatives:
            self.assertNotEqual(bad_source, post_lf, "negative mutation must not be a no-op")
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.apply_landing_customer_natural_historical(bad_source, TARGET_FILE)

        orig_cached = (helper._cached_raw_bytes, helper._cached_compiled)
        try:
            helper._cached_raw_bytes = None
            helper._cached_compiled = None
            with patch.object(Path, "read_bytes", return_value=b"{}"):
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.apply_landing_customer_natural_historical(post_lf, TARGET_FILE)
            bare_cr_fixture = self.fixture_lf.replace('"landing.hero.body"', '"landing.hero.body"\r', 1).encode("utf-8")
            with patch.object(Path, "read_bytes", return_value=bare_cr_fixture):
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.apply_landing_customer_natural_historical(post_lf, TARGET_FILE)
        finally:
            helper._cached_raw_bytes, helper._cached_compiled = orig_cached

        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_landing_natural_fixture({**self.fixture, "schema": "bad.v1"})
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_landing_natural_fixture({**self.fixture, "rows": self.fixture["rows"][:77]})
        noop_rows = [{**r, "old": r["new"]} if i == 0 else r for i, r in enumerate(self.fixture["rows"])]
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_landing_natural_fixture({**self.fixture, "rows": noop_rows})
        dup_rows = [{**r, "key": r0["key"]} if i == 1 else r for i, r in enumerate(self.fixture["rows"])]
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_landing_natural_fixture({**self.fixture, "rows": dup_rows})
        reordered_en = [
            {**self.fixture["rows"][27], "locale": "en"} if i == 26 else {**self.fixture["rows"][26], "locale": "en"} if i == 27 else r
            for i, r in enumerate(self.fixture["rows"])
        ]
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_landing_natural_fixture({**self.fixture, "rows": reordered_en})


if __name__ == "__main__":
    unittest.main()

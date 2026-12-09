import fs from "node:fs";
import { createHash } from "node:crypto";

const ERROR_PREFIX = "Unreviewed music sfx fixed result copy history";
const TARGET_FILE = "copyfast_music_media.py";
const EXPECTED_FIXTURE_LF_SHA256 = "4fad7969866f0e126ce02ada72dba7cde6221f9298d86194c575df0726d09c76";

const rawFixture = fs.readFileSync(new URL("../fixtures/music-sfx-fixed-result-copy-history.json", import.meta.url), "utf8");
const fixtureLf = rawFixture.replace(/\r\n/g, "\n");
if (createHash("sha256").update(fixtureLf, "utf8").digest("hex") !== EXPECTED_FIXTURE_LF_SHA256) {
  throw new Error(`${ERROR_PREFIX}: fixture checksum mismatch`);
}

const FIXTURE = JSON.parse(fixtureLf);
const RECORDS = FIXTURE.records;
const NEW_MARKERS = [
  '"label_vi": "Nhấn khi hé lộ"',
  '("Giai điệu pop bán hàng",',
  '("Giai điệu 3 nốt dễ nhớ",',
  '("Vui tươi / bán hàng", "tươi sáng, tích cực, tạo thiện cảm mua hàng"',
  'f"Hướng âm nhạc nguyên bản để biên tập (không tạo tệp nhạc):',
  '"delivery_notes": "Nội dung chỉ dùng để sao chép và biên tập.',
  'title = "Gợi ý hướng âm nhạc"',
  '"Người dựng tự chọn thời điểm đặt chính xác sau khi có video và nhịp dựng thật."',
  '"Call to action / closing"',
  'title = "Bảng gợi ý hiệu ứng âm thanh"',
  'title = "Editorial sound-effect suggestions"',
  '"Đã lập ba hướng âm nhạc bằng văn bản để bạn xem xét.',
  '"Đã lập ba vị trí gợi ý hiệu ứng âm thanh bằng văn bản để rà soát.',
];

function countOccurrences(source, fragment) {
  if (!fragment) return 0;
  return source.split(fragment).length - 1;
}

function detectUniformEol(source) {
  const hasCrlf = source.includes("\r\n");
  const withoutCrlf = source.replace(/\r\n/g, "");
  if (withoutCrlf.includes("\r")) {
    throw new Error(`${ERROR_PREFIX}: isolated CR byte in source`);
  }
  if (hasCrlf && withoutCrlf.includes("\n")) {
    throw new Error(`${ERROR_PREFIX}: mixed CRLF and LF line endings`);
  }
  return hasCrlf ? "\r\n" : "\n";
}

export function musicSfxFixedResultCopyHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${ERROR_PREFIX}: source and file must be strings`);
  }
  const normFile = file.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  if (normFile !== TARGET_FILE) return source;
  if (source.length === 0) return source;

  const hasSignal = NEW_MARKERS.some((m) => source.includes(m)) || RECORDS.some((r) => source.includes(r.newBlock.replace(/\n/g, "\r\n")) || source.includes(r.newBlock));
  if (!hasSignal) return source;

  const eol = detectUniformEol(source);
  const lf = eol === "\r\n" ? source.replace(/\r\n/g, "\n") : source;

  let prevStart = -1;
  const replacements = [];
  for (const rec of RECORDS) {
    if (countOccurrences(lf, rec.startMark) !== 1 || countOccurrences(lf, rec.endMark) !== 1) {
      throw new Error(`${ERROR_PREFIX}: missing or duplicate owner bounds for ${rec.id}`);
    }
    const startIdx = lf.indexOf(rec.startMark);
    const endIdx = lf.indexOf(rec.endMark, startIdx + rec.startMark.length);
    if (startIdx < 0 || endIdx <= startIdx || startIdx <= prevStart) {
      throw new Error(`${ERROR_PREFIX}: out-of-order owner bounds for ${rec.id}`);
    }
    prevStart = startIdx;

    const ownerSlice = lf.slice(startIdx, endIdx);
    if (ownerSlice !== rec.newBlock) {
      throw new Error(`${ERROR_PREFIX}: unreviewed or partial modification in ${rec.id}`);
    }
    if (countOccurrences(lf, rec.newBlock) !== 1) {
      throw new Error(`${ERROR_PREFIX}: duplicate block ${rec.id}`);
    }
    if (rec.oldBlock !== rec.newBlock && countOccurrences(lf, rec.oldBlock) !== 0) {
      throw new Error(`${ERROR_PREFIX}: mixed old/new fragment for ${rec.id}`);
    }
    replacements.push({ newBlock: rec.newBlock, oldBlock: rec.oldBlock });
  }

  let reversed = lf;
  for (let i = replacements.length - 1; i >= 0; i--) {
    const { newBlock, oldBlock } = replacements[i];
    reversed = reversed.replace(newBlock, () => oldBlock);
  }
  return eol === "\r\n" ? reversed.replace(/\n/g, "\r\n") : reversed;
}

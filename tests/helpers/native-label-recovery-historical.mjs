import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {realtimeSnapshotReceiptHistoricalSource} from "./realtime-snapshot-receipt-historical.mjs";
import {featureCatalogVideoNativeHistoricalSource} from "./feature-catalog-video-native-historical.mjs";
import {featureCatalogFullBundle135HistoricalSource,featureCatalogFullBundle135HistoricalSnapshot} from "./feature-catalog-full-bundle135-historical.mjs";

const contract = JSON.parse(fs.readFileSync(new URL("../fixtures/native-label-recovery-contract.json", import.meta.url), "utf8"));
assert.equal(contract.base, "1a57e62152855b1cff39956d43ad0ccfd5f3d5cb");
assert.equal(contract.records.length, 8);
const dictionary = new Map(contract.dictionaryRows.map(row => [row[0], row]));
const changes = [...contract.records, ...(contract.amendments || [])];
// Undo only the reviewed readiness patch before applying the immutable older inverse.
const readinessRaw = fs.readFileSync(new URL("../fixtures/realtime-wallet-readiness-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(readinessRaw).digest("hex"), "1eb1632d78df5f4718ff7593b4947c4e75c2869f45d0bc172285f8af239dd7d4");
const readiness = JSON.parse(readinessRaw);
const readinessNew = readiness.newLines.join("\n");
const readinessOld = changes.find(row => row.id === readiness.priorRecordId).new;
const earlyRaw = fs.readFileSync(new URL("../fixtures/realtime-early-events-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(earlyRaw).digest("hex"), "be161d47eb0f9804b215fe3bbba536116bc1db438de1c957c431f5d59afe1146");
const early = JSON.parse(earlyRaw);
assert.equal(early.base, "d1e8d017958423c28102a486482ba36bad2a8902");
assert.equal(early.records.length, 4);
const walletIdentityRaw = fs.readFileSync(new URL("../fixtures/bridge-wallet-read-identity-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(walletIdentityRaw).digest("hex"), "293a7c99a89380afc238cf3fa783e55aed61b42c2a1ae58d09c0957fcfa5de8f");
const walletIdentity = JSON.parse(walletIdentityRaw);
assert.equal(walletIdentity.spec, "RT-ADMISSION-PREFIX");
assert.equal(walletIdentity.base, "01566a7e26dd866db9dbf4ac54d90ca4d245b12c");
assert.equal(walletIdentity.file, "copyfast_bridge.py");
const walletIdentityNew = walletIdentity.newLines.join("\n");
const walletIdentityOld = walletIdentity.oldLines.join("\n");
const exportRaw = fs.readFileSync(new URL("../fixtures/realtime-export-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(exportRaw).digest("hex"), "92bc5ff93fac95efd748330774d25eeebf2c6883143273bf57c286f88d47ea51");
const exportReview = JSON.parse(exportRaw);
const exportNew = exportReview.newLines.join("\n");
const exportOld = exportReview.oldLines.join("\n");

export function nativeLabelRecoveryHistoricalSource(source, file) {
  source = realtimeSnapshotReceiptHistoricalSource(source, file);
  if (file === exportReview.file && exportReview.markers.some(marker => source.includes(marker))) {
    assert.equal(source.split(exportNew).length - 1, 1, "Unreviewed realtime export snapshot source");
    for (const marker of exportReview.markers) assert.equal(source.split(marker).length - 1, 1, "Duplicate realtime export snapshot source");
    source = source.replace(exportNew, () => exportOld);
  }
  if (file === walletIdentity.file && walletIdentity.markers.some(marker => source.includes(marker))) {
    assert.equal(source.split(walletIdentityNew).length - 1, 1, "Unreviewed bridge wallet read identity source");
    source = source.replace(walletIdentityNew, () => walletIdentityOld);
  }
  if (file === early.file && early.records.some(row => source.includes(row.newLines.join("\n")))) {
    for (const row of [...early.records].reverse()) {
      const approved = row.newLines.join("\n");
      assert.equal(source.split(approved).length - 1, 1, "Unreviewed realtime early-event source");
      source = source.replace(approved, () => row.oldLines.join("\n"));
    }
  }
  if (file === readiness.file && source.includes(readiness.marker)) {
    assert.equal(source.split(readinessNew).length - 1, 1, "Unreviewed realtime wallet readiness source");
    source = source.replace(readinessNew, () => readinessOld);
  }
  source = featureCatalogFullBundle135HistoricalSource(source, file);
  source = featureCatalogVideoNativeHistoricalSource(source, file);
  const records = changes.filter(row => row.file === file);
  if (!records.some(row => source.includes(row.new))) return source;
  for (const row of [...records].reverse()) {
    assert.equal(source.split(row.new).length - 1, 1, "Unreviewed native label recovery source");
    source = source.replace(row.new, () => row.old);
  }
  return source;
}

export function nativeLabelRecoveryHistoricalSnapshot(entries, locale) {
  const index = ["vi", "en", "zh"].indexOf(locale);
  assert(index >= 0 && Array.isArray(entries));
  entries = featureCatalogFullBundle135HistoricalSnapshot(entries, locale);
  const additions = entries.filter(([key]) => dictionary.has(key));
  if (!additions.length) return entries;
  assert.equal(additions.length, 14, "Partial native label dictionary");
  assert.equal(new Set(additions.map(([key]) => key)).size, 14, "Duplicate native label dictionary");
  for (const [key, value] of additions) assert.equal(value, dictionary.get(key)[index + 1], "Unreviewed native label copy");
  return entries.filter(([key]) => !dictionary.has(key));
}

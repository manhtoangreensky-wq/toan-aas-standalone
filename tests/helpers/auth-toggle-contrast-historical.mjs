// One approved CSS inverse for old tests only; current native tests read raw CSS.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
const fail = "Unreviewed auth toggle contrast history";
const raw = fs.readFileSync(new URL("../fixtures/auth-toggle-contrast-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(raw).digest("hex"), "9fdc2800e70bbbb4038ee4a1234f7897a062463d3664f7023bfae96daa365ea5", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "04ff62e27584239eb1e9d527f36f9bf825607f7e");
assert.equal(fixture.file, "static/portal/portal-theme.css");
export function authToggleContrastHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  if (file !== fixture.file) return source;
  if (!source.includes(fixture.marker)) return source;
  const versions = [fixture.after, fixture.after.replace(/\n/g, "\r\n")];
  assert.equal(versions.reduce((count, version) => count + source.split(version).length - 1, 0), 1, fail);
  assert.equal(source.split(fixture.marker).length - 1, 1, fail + " marker");
  const after = versions.find(version => source.includes(version));
  return source.replace(after, () => fixture.before.replace(/\n/g, after.includes("\r\n") ? "\r\n" : "\n"));
}

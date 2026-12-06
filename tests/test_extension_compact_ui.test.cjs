const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../extensions/chrome-live-translate");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

test("extension declares green toolbar icon assets at all Chrome action sizes", () => {
  assert.deepEqual(manifest.action.default_icon, {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  });
  for (const size of [16, 32, 48, 128]) {
    const file = path.join(root, "icons", `icon${size}.png`);
    assert.equal(fs.existsSync(file), true);
    const png = fs.readFileSync(file);
    assert.equal(png.slice(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});

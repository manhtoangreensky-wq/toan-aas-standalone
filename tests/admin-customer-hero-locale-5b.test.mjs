import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const EXPECTED = [["vi", "Khách hàng"], ["en", "Customers"], ["zh", "客户"]];

function safeText(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractCustomerCasesSource() {
  const testDir = path.dirname(fileURLToPath(import.meta.url));
  const portalPath = path.resolve(testDir, "..", "static", "portal", "portal.js");
  const portalSource = fs.readFileSync(portalPath, "utf8");
  const renderCallIdx = portalSource.indexOf("window.TOANAASAdminCustomerDirectory.render(page, context,");
  assert.notEqual(renderCallIdx, -1, "customer renderer call anchor missing");

  const startIdx = portalSource.lastIndexOf('case "admin-customer-directory":', renderCallIdx);
  assert.notEqual(startIdx, -1, "customer directory case anchor missing");
  assert.ok(renderCallIdx - startIdx < 400, "customer case start anchor out of bounds");

  const detailAnchor = 'case "admin-customer-directory-detail":';
  const detailIdx = portalSource.indexOf(detailAnchor, startIdx);
  assert.notEqual(detailIdx, -1, "customer detail case anchor missing");
  assert.ok(detailIdx < renderCallIdx, "customer detail case must precede renderer call");

  const afterDetailIdx = detailIdx + detailAnchor.length;
  const nextCaseMatch = /\r?\n[ \t]*case\s+["'][^"']+["']\s*:/.exec(portalSource.slice(afterDetailIdx));
  assert.ok(nextCaseMatch, "next case anchor after customer cases missing");

  const customerCases = portalSource.slice(startIdx, afterDetailIdx + nextCaseMatch.index);
  assert.ok(customerCases.length > 0 && customerCases.length < 4000, "bounded slice check failed");
  assert.equal((customerCases.match(/\bcase\s+["']/g) || []).length, 2, "must extract only customer cases");
  return customerCases;
}

test("customer hero section switches VI->EN->ZH across list/detail and mounted/fallback", () => {
  assert.equal(safeText("<a\"'&>"), "&lt;a&quot;&#39;&amp;&gt;");
  const customerCases = extractCustomerCasesSource();
  let activeLocale = "vi";
  let detailEnrichCalls = 0;

  const sandbox = {
    window: {},
    safeText,
    badge: (label) => safeText(label),
    adminCustomerDirectoryText: (vi, en, zh) => (activeLocale === "en" ? en : activeLocale === "zh" ? zh : vi),
    renderHero: (heroPage, heroContext) => {
      assert.ok(heroContext && typeof heroContext === "object", "renderHero must receive context");
      assert.deepEqual([heroPage.title, heroPage.description, heroPage.status], ["Directory", "Customer directory", "ready"]);
      return safeText(heroPage && heroPage.section);
    },
    enrichAdminCustomer360Detail: (content) => {
      detailEnrichCalls += 1;
      return content;
    },
    renderAdminCustomerCreateModal: () => {
      throw new Error("create modal stub should not run when flag is false");
    },
    renderAdminCustomerSafetyModal: () => {
      throw new Error("safety modal stub should not run when flag is false");
    },
  };

  const renderCustomerCases = vm.runInNewContext(
    `(function (page, context) {\n"use strict";\nswitch (page.layout) {\n${customerCases}\n}\n})`,
    sandbox
  );
  const context = Object.freeze({ adminCustomerCreateOpen: false, adminCustomerSafetyModal: false });
  const mountedModule = {
    render(p, ctx, helpers) {
      assert.equal(typeof helpers.renderEmpty, "function");
      const hero = p.layout === "admin-customer-directory-detail" ? helpers.renderHero(p) : helpers.renderHero(p, ctx);
      return `<div data-customer-hero="${helpers.safeText(p.layout)}">${hero}</div>`;
    },
  };

  for (const modulePresent of [true, false]) {
    sandbox.window.TOANAASAdminCustomerDirectory = modulePresent ? mountedModule : undefined;
    for (const layout of ["admin-customer-directory", "admin-customer-directory-detail"]) {
      const page = Object.freeze({
        layout,
        section: "Admin ERP",
        title: "Directory",
        description: "Customer directory",
        status: "ready",
        actions: Object.freeze(["create"]),
      });
      for (const [locale, expectedSection] of EXPECTED) {
        activeLocale = locale;
        const output = renderCustomerCases(page, context);
        assert.equal(/admin erp/i.test(output), false, `${layout} (${locale}) leaked Admin ERP`);
        const match = modulePresent
          ? output.match(/^<div data-customer-hero="[^"]+">(.*?)<\/div>$/)
          : output.match(/^<article class="portal-page">(.*?)<section class="portal-card/);
        assert.ok(match, `expected hero wrapper for ${layout} (${locale})`);
        assert.equal(match[1], expectedSection);
        assert.deepEqual([page.section, page.title, page.description, page.status], ["Admin ERP", "Directory", "Customer directory", "ready"]);
      }
    }
  }
  assert.equal(detailEnrichCalls, 3);
});

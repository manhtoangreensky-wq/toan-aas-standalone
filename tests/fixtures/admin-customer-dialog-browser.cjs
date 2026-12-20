"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const HOST = "127.0.0.1";
const ALLOWED_LOCALES = new Set(["vi", "en", "zh"]);
const ALLOWED_THEMES = new Set(["light", "dark"]);
const REQUIRED_ASSETS = ["static/portal/portal.js", "static/portal/portal-i18n.js", "static/portal/admin-customer-directory.js"];
const ASSET_ALLOWLIST = new Map([
  ["/static/logo_ch%C3%ADnh_th%E1%BB%A9c.png", { rel: "static/logo_chính_thức.png", type: "image/png" }],
  ["/static/portal/portal.css", { rel: "static/portal/portal.css", type: "text/css; charset=utf-8" }],
  ["/static/portal/portal-theme.css", { rel: "static/portal/portal-theme.css", type: "text/css; charset=utf-8" }],
  ["/static/portal/portal-i18n.js", { rel: "static/portal/portal-i18n.js", type: "application/javascript; charset=utf-8" }],
  ["/static/portal/portal-motion.js", { rel: "static/portal/portal-motion.js", type: "application/javascript; charset=utf-8" }],
  ["/static/portal/admin-customer-directory.js", { rel: "static/portal/admin-customer-directory.js", type: "application/javascript; charset=utf-8" }],
  ["/static/portal/portal.js", { rel: "static/portal/portal.js", type: "application/javascript; charset=utf-8" }]
]);
const SYNTHETIC_LIST_ENVELOPE = Object.freeze({
  source: "web_accounts_redacted",
  customers: Object.freeze([
    Object.freeze({
      id: "00000000-0000-4000-8000-000000000001", display_name: "Synthetic Customer A",
      email: "synthetic-a@example.invalid", account_type: "standard", role: "user", role_label: "Khách hàng",
      status: "active", password_login_enabled: true, telegram_linked: false,
      profile: Object.freeze({ locale: "vi", timezone: "Asia/Ho_Chi_Minh", avatar_style: "default" }),
      created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-02T00:00:00Z"
    }),
    Object.freeze({
      id: "00000000-0000-4000-8000-000000000002", display_name: "Synthetic Customer B",
      email: "synthetic-b@example.invalid", account_type: "standard", role: "user", role_label: "Khách hàng",
      status: "locked", password_login_enabled: false, telegram_linked: true,
      profile: Object.freeze({ locale: "en", timezone: "UTC", avatar_style: "default" }),
      created_at: "2026-01-03T00:00:00Z", updated_at: "2026-01-04T00:00:00Z"
    })
  ]),
  returned: 2, limit: 25, offset: 0, has_more: false, next_offset: null,
  filters: Object.freeze({ q: "", status: "all" })
});

function parseArgs(argv) {
  let repo = "";
  let port = 0;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--repo" && i + 1 < argv.length) { repo = argv[++i]; continue; }
    if (arg.startsWith("--repo=")) { repo = arg.slice("--repo=".length); continue; }
    if (arg === "--port" && i + 1 < argv.length) { port = Number(argv[++i]); continue; }
    if (arg.startsWith("--port=")) { port = Number(arg.slice("--port=".length)); continue; }
    throw new Error("Usage: node tests/fixtures/admin-customer-dialog-browser.cjs --repo <path> [--port <0..65535>]");
  }
  if (!repo) throw new Error("Missing required --repo <path>");
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Invalid --port value");
  return { repo: path.resolve(repo), port };
}

function buildSecurityHeaders(contentType) {
  return {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'"
  };
}

function renderFixtureHtml(locale, theme, existingPaths) {
  const safeLocale = ALLOWED_LOCALES.has(locale) ? locale : "vi";
  const safeTheme = ALLOWED_THEMES.has(theme) ? theme : "light";
  const cssLinks = ["/static/portal/portal.css", "/static/portal/portal-theme.css"].filter((p) => existingPaths.has(p)).map((p) => `<link rel="stylesheet" href="${p}">`).join("\n  ");
  const scriptTags = ["/static/portal/portal-i18n.js", "/static/portal/portal-motion.js", "/static/portal/admin-customer-directory.js", "/static/portal/portal.js"].filter((p) => existingPaths.has(p)).map((p) => `<script src="${p}"></script>`).join("\n  ");
  const safeSeed = JSON.stringify({ locale: safeLocale, theme: safeTheme, envelope: SYNTHETIC_LIST_ENVELOPE }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="${safeLocale}" data-portal-theme="${safeTheme}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QA Fixture - Admin Customer Create Dialog Visual</title>
  ${cssLinks}
</head>
<body style="margin:0;padding-top:76px">
  <section id="qa-controls" data-qa-remounts="0" data-qa-routes="0" aria-label="QA fixture controls" style="position:fixed;top:0;left:0;right:0;z-index:2001;box-sizing:border-box;width:100%;max-width:100%;margin:0;padding:4px 8px;border-bottom:1px solid #64748b;background:#f8fafc;color:#0f172a;font:12px/1.2 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center">
    <button type="button" data-qa-action="remount" style="min-height:44px;padding:4px 8px;border:1px solid #475569;border-radius:8px;background:#fff;color:#0f172a;font:600 12px system-ui,sans-serif;cursor:pointer">Remount</button>
    <button type="button" data-qa-action="route-away" style="min-height:44px;padding:4px 8px;border:1px solid #475569;border-radius:8px;background:#fff;color:#0f172a;font:600 12px system-ui,sans-serif;cursor:pointer">Route</button>
    <button type="button" data-qa-action="reset" style="min-height:44px;padding:4px 8px;border:1px solid #475569;border-radius:8px;background:#fff;color:#0f172a;font:600 12px system-ui,sans-serif;cursor:pointer">Reset</button>
    <output id="qa-counts" data-qa-counts aria-live="polite" style="font:11px/1.2 ui-monospace,monospace;color:#0f172a">open:0 close:0 create:0 other:0 total:0 writes:0</output>
  </section>
  <div class="portal-shell" data-portal-shell>
    <aside class="portal-sidebar" data-portal-sidebar></aside>
    <div class="portal-body"><header class="portal-header" data-portal-header></header><main class="portal-main" data-portal-main></main></div>
    <nav class="portal-mobile-nav" data-portal-mobile-nav></nav>
    <div class="portal-command-palette" data-portal-command-palette hidden></div>
  </div>
  <script>
    (function () {
      var seed = ${safeSeed};
      window.__TOAN_AAS_PORTAL__ = {
        path: "/admin/customers", locale: seed.locale, lang: seed.locale, interfaceLocale: seed.locale,
        session: { authenticated: true, role: "admin", csrfToken: "qa-local-ui-fixture" },
        adminCustomerCreateOpen: false, adminCustomerSafetyModal: null,
        adminCustomerDirectory: {
          items: seed.envelope.customers, customer: null, filters: seed.envelope.filters,
          pagination: { limit: seed.envelope.limit, offset: seed.envelope.offset, returned: seed.envelope.returned, has_more: seed.envelope.has_more, next_offset: seed.envelope.next_offset },
          readState: "ready", error: ""
        }
      };
    })();
  </script>
  ${scriptTags}
  <script>
    (function () {
      var seed = ${safeSeed}, ALLOWED = { vi: true, en: true, zh: true };
      var SAFE_ACTIONS = { "admin-customer-create-open": true, "admin-customer-create-close": true, "admin-customer-create": true, "admin-customer-filter": true, "admin-customer-clear": true, "admin-customer-page": true, "admin-customer-refresh": true };
      function clone(value) { return JSON.parse(JSON.stringify(value)); }
      function makeInitialContext(locale) {
        var loc = ALLOWED[locale] ? locale : "vi", dir = window.TOANAASAdminCustomerDirectory;
        var norm = dir && typeof dir.normalizeList === "function" ? dir.normalizeList(clone(seed.envelope)) : clone(seed.envelope);
        return {
          path: "/admin/customers", locale: loc, lang: loc, interfaceLocale: loc,
          session: { authenticated: true, role: "admin", csrfToken: "qa-local-ui-fixture" },
          adminCustomerCreateOpen: false, adminCustomerSafetyModal: null,
          adminCustomerDirectory: {
            items: norm.customers, customer: null, filters: norm.filters,
            pagination: { limit: norm.limit, offset: norm.offset, returned: norm.returned, has_more: norm.has_more, next_offset: norm.next_offset },
            readState: "ready", error: ""
          }
        };
      }
      function applyLocale(loc) {
        var safe = ALLOWED[loc] ? loc : "vi";
        document.documentElement.lang = safe;
        if (window.TOANAASI18n && typeof window.TOANAASI18n.setLocale === "function") window.TOANAASI18n.setLocale(safe);
        ctx.locale = safe; ctx.lang = safe; ctx.interfaceLocale = safe;
      }
      var seq = 0, events = [], remounts = 0, routes = 0, counts = { open: 0, close: 0, create: 0, other: 0, total: 0 };
      var countEl = document.getElementById("qa-counts"), qaBar = document.getElementById("qa-controls");
      function renderCounts() {
        if (countEl) countEl.textContent = "open:" + counts.open + " close:" + counts.close + " create:" + counts.create + " other:" + counts.other + " total:" + counts.total + " writes:0";
      }
      var ctx = makeInitialContext(seed.locale);
      applyLocale(seed.locale);
      function mount(options) { window.TOANAASPortal.mount(clone(ctx), options); }
      window.addEventListener(window.TOANAASPortal.ACTION_EVENT, function (event) {
        var detail = (event && event.detail) || {}, rawAction = typeof detail.action === "string" ? detail.action : "";
        var safeAction = SAFE_ACTIONS[rawAction] ? rawAction : "other-synthetic-action";
        var fieldCount = detail.fields && typeof detail.fields === "object" ? Object.keys(detail.fields).length : 0;
        events.push({ seq: ++seq, action: safeAction, route: typeof detail.route === "string" ? detail.route : "", fieldCount: fieldCount });
        counts.total += 1;
        if (safeAction === "admin-customer-create-open") { counts.open += 1; ctx.adminCustomerCreateOpen = true; renderCounts(); mount(); return; }
        if (safeAction === "admin-customer-create-close") { counts.close += 1; ctx.adminCustomerCreateOpen = false; renderCounts(); mount(); return; }
        if (safeAction === "admin-customer-create") { counts.create += 1; renderCounts(); return; }
        counts.other += 1;
        renderCounts();
      });
      var qaApi = {
        events: events, counts: counts, serverWrites: 0,
        getContext: function () { return clone(ctx); },
        setLocale: function (locale) { applyLocale(locale); mount(); },
        hydrate: function (patch) {
          if (patch && typeof patch === "object") {
            if (typeof patch.readState === "string") ctx.adminCustomerDirectory.readState = patch.readState;
            if (Array.isArray(patch.items)) ctx.adminCustomerDirectory.items = clone(patch.items);
          }
          remounts += 1; if (qaBar) qaBar.setAttribute("data-qa-remounts", String(remounts));
          mount({ reason: "data-hydration" });
          renderCounts();
        },
        routeAway: function (nextPath) {
          var target = typeof nextPath === "string" && nextPath.charAt(0) === "/" && nextPath.charAt(1) !== "/" ? nextPath : "/dashboard";
          routes += 1; if (qaBar) qaBar.setAttribute("data-qa-routes", String(routes));
          window.history.pushState({}, "", target); ctx.path = target; ctx.adminCustomerCreateOpen = false; mount();
          renderCounts();
        },
        reset: function (locale) {
          window.history.pushState({}, "", "/admin/customers" + window.location.search);
          ctx = makeInitialContext(locale || ctx.locale); applyLocale(ctx.locale);
          events.length = 0; remounts = 0; routes = 0; counts.open = 0; counts.close = 0; counts.create = 0; counts.other = 0; counts.total = 0;
          if (qaBar) { qaBar.setAttribute("data-qa-remounts", "0"); qaBar.setAttribute("data-qa-routes", "0"); }
          renderCounts();
          mount();
        }
      };
      window.__ADMIN_CUSTOMER_DIALOG_QA__ = qaApi;
      if (qaBar) {
        qaBar.addEventListener("mousedown", function (ev) {
          if (ev.target && ev.target.closest && ev.target.closest("[data-qa-action]")) ev.preventDefault();
        });
        qaBar.addEventListener("click", function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest("[data-qa-action]") : null;
          if (!btn) return;
          var act = btn.getAttribute("data-qa-action");
          if (act === "remount") qaApi.hydrate({ readState: "ready" });
          else if (act === "route-away") qaApi.routeAway("/dashboard");
          else if (act === "reset") qaApi.reset();
        });
      }
      renderCounts();
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { mount(); });
      else mount();
    })();
  </script>
</body>
</html>`;
}

function main() {
  const { repo, port } = parseArgs(process.argv.slice(2));
  for (const rel of REQUIRED_ASSETS) {
    if (!fs.existsSync(path.join(repo, rel))) throw new Error(`Missing required public asset: ${rel}`);
  }
  const existingPaths = new Set();
  for (const [urlPath, meta] of ASSET_ALLOWLIST.entries()) {
    if (fs.existsSync(path.join(repo, meta.rel))) existingPaths.add(urlPath);
  }
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, buildSecurityHeaders("application/json; charset=utf-8"));
      res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "method_not_allowed", serverWrites: 0 }));
      return;
    }
    let parsedUrl;
    try { parsedUrl = new URL(req.url || "/", `http://${HOST}`); } catch (_) {
      res.writeHead(400, buildSecurityHeaders("application/json; charset=utf-8"));
      res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "bad_request" }));
      return;
    }
    if (parsedUrl.pathname === "/favicon.ico") { res.writeHead(204); res.end(); return; }
    if (parsedUrl.pathname === "/admin/customers") {
      const rawLocale = parsedUrl.searchParams.get("locale");
      const rawTheme = parsedUrl.searchParams.get("theme");
      const locale = rawLocale === null || rawLocale === "" ? "vi" : rawLocale.trim().toLowerCase();
      const theme = rawTheme === null || rawTheme === "" ? "light" : rawTheme.trim().toLowerCase();
      if (!ALLOWED_LOCALES.has(locale)) {
        res.writeHead(400, buildSecurityHeaders("application/json; charset=utf-8"));
        res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "invalid_locale" }));
        return;
      }
      if (!ALLOWED_THEMES.has(theme)) {
        res.writeHead(400, buildSecurityHeaders("application/json; charset=utf-8"));
        res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "invalid_theme" }));
        return;
      }
      res.writeHead(200, buildSecurityHeaders("text/html; charset=utf-8"));
      res.end(req.method === "HEAD" ? undefined : renderFixtureHtml(locale, theme, existingPaths));
      return;
    }
    const asset = ASSET_ALLOWLIST.get(parsedUrl.pathname);
    if (asset && existingPaths.has(parsedUrl.pathname)) {
      const data = fs.readFileSync(path.join(repo, asset.rel));
      res.writeHead(200, buildSecurityHeaders(asset.type));
      res.end(req.method === "HEAD" ? undefined : data);
      return;
    }
    res.writeHead(404, buildSecurityHeaders("application/json; charset=utf-8"));
    res.end(req.method === "HEAD" ? undefined : JSON.stringify({ error: "not_found" }));
  });
  server.on("connection", (socket) => { sockets.add(socket); socket.on("close", () => sockets.delete(socket)); });
  const shutdown = () => { for (const socket of sockets) socket.destroy(); server.close(() => process.exit(0)); };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  server.listen(port, HOST, () => {
    const addr = server.address();
    process.stdout.write(JSON.stringify({ origin: `http://${HOST}:${addr.port}`, host: HOST, port: addr.port, url: `http://${HOST}:${addr.port}/admin/customers` }) + "\n");
  });
}

try { main(); } catch (err) {
  process.stderr.write(String(err && err.message ? err.message : err) + "\n");
  process.exit(1);
}

// Browser walk-through of the admin page's inquiries view (/admin/).
//
// Google Identity Services and the moderation API are replaced by route
// interception, as in tests/admin-browser.mjs: GIS is a stand-in script
// that hands the page fake ID tokens, and the API is a small in-memory
// backend with the shapes of the inquiry contract (GET /admin/inquiries,
// GET /admin/inquiries/{id}, POST.../resolve, POST.../reopen). The walk
// signs in, opens the inquiries tab, checks the two seeded inquiries from
// 2026-11-19 show up, opens one detail (message, attachment name and the
// reply address, with no direct send), filters by source and address,
// resolves one inquiry and reopens it again.
//
// node tests/admin-inquiries-browser.mjs
// ADMIN_BASE_URL=http://127.0.0.1:8790 node tests/admin-inquiries-browser.mjs
// # through wrangler dev
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const publicDir = normalize(new URL("../public/", import.meta.url).pathname);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

function startStaticServer() {
  const server = createServer(async (request, response) => {
    let path = decodeURIComponent(new URL(request.url, "http://x").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(publicDir, path));
    if (!file.startsWith(publicDir)) return response.writeHead(403).end();
    try {
      const body = await readFile(file);
      response.writeHead(200, {
        "content-type": TYPES[extname(file)] || "application/octet-stream",
      });
      response.end(body);
    } catch {
      response
        .writeHead(404, { "content-type": "text/plain" })
        .end("not found");
    }
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve(server)),
  );
}

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const fakeToken = (n) =>
  `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ exp: Math.floor(Date.now() / 1000) + 3600, n })}.sig${n}`;

/** The two real inquiries from 2026-11-19 (JST), newest first. */
function seedInquiries() {
  return [
    {
      id: "inq-20261119-1424",
      name: "名倉 瑞月",
      email: "tukiluna32@gmail.com",
      kind: "other",
      subject: "【NIARIM お問い合わせ】その他",
      message: "動作確認のためのテスト送信です",
      attachments: [
        {
          name: "スクリーンショット2026-11-17 095504.png",
          type: "image/png",
          size: 123456,
        },
      ],
      source: "form",
      toAddress: "support",
      status: "open",
      receivedAt: "2026-11-19T05:24:00.000Z",
    },
    {
      id: "inq-20261119-1417",
      name: "名倉 瑞月",
      email: "tukiluna32@gmail.com",
      kind: "usage",
      subject: "【NIARIM お問い合わせ】使い方について",
      message: "テストテスト",
      attachments: [
        {
          name: "スクリーンショット2026-11-13 155517.png",
          type: "image/png",
          size: 234567,
        },
      ],
      source: "form",
      toAddress: "support",
      status: "open",
      receivedAt: "2026-11-19T05:17:00.000Z",
      deleteAt: "2027-11-19T05:17:00.000Z",
    },
  ];
}

/** A tiny in-memory stand-in for the inquiry admin contract. */
function makeBackend() {
  const inquiries = seedInquiries();
  const state = { inquiries, log: [] };

  function handle(method, path, params, body) {
    if (method === "GET" && path === "admin/me")
      return [
        200,
        {
          email: "test-moderator@miranima-studio.com",
          settings: {
            reportHideThreshold: 3,
            strikeSuspendThreshold: 3,
            mailDailyCap: 30,
          },
        },
      ];
    if (method === "GET" && path === "admin/reports")
      return [200, { reports: [], nextCursor: null }];
    if (method === "GET" && path === "admin/inquiries") {
      const status = params.get("status") || "open";
      const source = params.get("source") || "all";
      const toAddress = params.get("toAddress") || "all";
      const filtered = inquiries.filter(
        (item) =>
          (status === "all" || item.status === status) &&
          (source === "all" || item.source === source) &&
          (toAddress === "all" || item.toAddress === toAddress),
      );
      return [200, { inquiries: filtered, nextCursor: null }];
    }
    const match = path.match(
      /^admin\/inquiries\/([^/]+)(?:\/(resolve|reopen))?$/,
    );
    if (match) {
      const inquiry = inquiries.find((item) => item.id === match[1]);
      if (!inquiry) return [404, { error: "not found", code: "NOT_FOUND" }];
      if (method === "GET" && !match[2]) return [200, { inquiry }];
      if (method === "POST" && match[2] === "resolve") {
        inquiry.status = "resolved";
        return [200, { inquiry }];
      }
      if (method === "POST" && match[2] === "reopen") {
        inquiry.status = "open";
        return [200, { inquiry }];
      }
    }
    return [404, { error: `該当するルートがありません: ${method} ${path}` }];
  }

  state.route = async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const origin = request.headers().origin;
    const cors = {
      "access-control-allow-origin": origin || "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
      vary: "origin",
    };
    if (request.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers: cors, body: "" });
    const body = request.postData() ? JSON.parse(request.postData()) : {};
    const [status, json] = handle(
      request.method(),
      url.pathname.replace(/^\/+/, ""),
      url.searchParams,
      body,
    );
    state.log.push({
      method: request.method(),
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      body,
      status,
      authorization: request.headers().authorization,
    });
    return route.fulfill({
      status,
      headers: { ...cors, "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(json),
    });
  };
  return state;
}

function gisScript(tokens) {
  return `(() => {
const tokens = ${JSON.stringify(tokens)};
let next = 0;
window.google = { accounts: { id: {
initialize(options) { this.callback = options.callback;},
renderButton(mount) {
const button = document.createElement("button");
button.type = "button";
button.textContent = "テスト用のGoogleログイン";
button.addEventListener("click", () => this.callback({ credential: tokens[Math.min(next++, tokens.length - 1)]}));
mount.append(button);
},
disableAutoSelect() {},
}}};
})();`;
}

const external = process.env.ADMIN_BASE_URL?.replace(/\/$/, "");
const server = external ? null : await startStaticServer();
const base = external || `http://127.0.0.1:${server.address().port}`;
let config = {
  clientId: "test-client.apps.googleusercontent.com",
  apiBaseUrl: "https://api.example.invalid/",
};
if (external) {
  const response = await fetch(`${base}/api/admin/config`);
  assert.equal(
    response.status,
    200,
    "wrangler dev must serve /api/admin/config",
  );
  config = await response.json();
}
const apiOrigin = new URL(config.apiBaseUrl).origin;
const shotDir = process.env.SHOT_DIR || "/tmp";

const browser = await chromium.launch(launchOptions());
const tokens = [fakeToken(1)];
const backend = makeBackend();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const problems = [];
page.on("pageerror", (error) => problems.push("pageerror: " + error.message));
page.on("console", (message) => {
  if (
    message.type() === "error" ||
    /Content Security Policy/i.test(message.text())
  )
    problems.push("console: " + message.text());
});
await page.route(`${base}/api/admin/config`, (route) =>
  route.fulfill({ status: 200, json: config }),
);
await page.route("https://accounts.google.com/gsi/client", (route) =>
  route.fulfill({ contentType: "text/javascript", body: gisScript(tokens) }),
);
await page.route(`${apiOrigin}/**`, backend.route);

try {
  await page.goto(`${base}/admin/`);

  // ---- Sign in -----------------------------------------------------------
  await page.getByRole("button", { name: "テスト用のGoogleログイン" }).click();
  await page
    .locator("#admin-email")
    .filter({ hasText: "test-moderator" })
    .waitFor();

  // ---- The two seeded inquiries show up ----------------------------------
  await page.locator("#admin-view-tab-inquiries").click();
  const list = page.locator("#admin-inquiry-list");
  await list
    .locator(".admin-card", {
      hasText: "【NIARIM お問い合わせ】使い方について",
    })
    .waitFor();
  assert.equal(await list.locator(".admin-card").count(), 2);
  assert.equal(
    await page.locator("#admin-inquiry-summary").textContent(),
    "表示中：2件",
  );
  const usage = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】使い方について",
  });
  assert.match(await usage.textContent(), /名倉 瑞月/);
  assert.match(await usage.textContent(), /tukiluna32@gmail\.com/);
  assert.match(await usage.textContent(), /使い方について/);
  assert.match(await usage.textContent(), /2026\/11\/19（木）14:17/);
  // Stored inquiries are deleted a year after receipt (DynamoDB TTL).
  assert.match(await usage.textContent(), /保存期限：2027\/11\/19（金）14:17/);
  assert.match(await usage.textContent(), /テストテスト/);
  assert.match(await usage.textContent(), /未対応/);
  assert.match(await usage.textContent(), /送信元：フォーム/);
  assert.match(await usage.textContent(), /宛先：support/);
  const other = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】その他",
  });
  assert.match(await other.textContent(), /2026\/11\/19（木）14:24/);
  // Rows stored before the retention have no deletion time.
  assert.doesNotMatch(await other.textContent(), /保存期限/);
  assert.match(await other.textContent(), /動作確認のためのテスト送信です/);

  // ---- Detail: full message, attachment, reply by mail --------------------
  await usage.getByRole("button", { name: "詳細を見る" }).click();
  await list
    .locator(".admin-card", {
      hasText: "スクリーンショット2026-11-13 155517.png",
    })
    .waitFor();
  assert.match(await usage.textContent(), /返信はメールで行います/);
  assert.match(await usage.textContent(), /返信先：tukiluna32@gmail\.com/);
  assert.equal(
    await usage.getByRole("button", { name: "メールで返信する" }).count(),
    1,
  );
  assert.equal(
    await usage.getByRole("button", { name: "直接送信" }).count(),
    0,
    "no direct send from the admin page",
  );
  await page.screenshot({ path: `${shotDir}/inquiry-admin-detail.png` });
  await usage.getByRole("button", { name: "詳細を閉じる" }).click();
  assert.equal(
    await usage.locator("text=スクリーンショット2026-11-13 155517.png").count(),
    0,
  );

  // ---- Filters: address and source ---------------------------------------
  await page.locator("#admin-inquiry-to-address").selectOption("contact");
  await page
    .locator("#admin-inquiry-status")
    .filter({ hasText: "未対応のお問い合わせはありません。" })
    .waitFor();
  assert.equal(await list.locator(".admin-card").count(), 0);
  await page.locator("#admin-inquiry-to-address").selectOption("all");
  await list.locator(".admin-card").first().waitFor();
  assert.equal(await list.locator(".admin-card").count(), 2);
  await page.locator("#admin-inquiry-source").selectOption("mail");
  await page
    .locator("#admin-inquiry-status")
    .filter({ hasText: "未対応のお問い合わせはありません。" })
    .waitFor();
  await page.locator("#admin-inquiry-source").selectOption("form");
  await list.locator(".admin-card").first().waitFor();
  assert.equal(await list.locator(".admin-card").count(), 2);

  await page.screenshot({ path: `${shotDir}/inquiry-admin-list.png` });

  // ---- Resolve, then reopen ----------------------------------------------
  await usage.getByRole("button", { name: "対応済みにする" }).click();
  await page.locator("#admin-confirm").waitFor();
  await page.locator("#admin-confirm-submit").click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-list .admin-card").length === 1,
  );
  assert.equal(
    await page.locator("#admin-inquiry-summary").textContent(),
    "表示中：1件",
  );
  assert.ok(
    backend.log.some(
      (entry) =>
        entry.method === "POST" &&
        entry.path === "/admin/inquiries/inq-20261119-1417/resolve" &&
        entry.status === 200,
    ),
    "resolve was posted",
  );
  await page.locator("#admin-inquiry-tab-resolved").click();
  await list
    .locator(".admin-card", {
      hasText: "【NIARIM お問い合わせ】使い方について",
    })
    .waitFor();
  const resolved = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】使い方について",
  });
  assert.match(await resolved.textContent(), /対応済み/);
  await resolved.getByRole("button", { name: "未対応に戻す" }).click();
  await page.locator("#admin-confirm-submit").click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-list .admin-card").length === 0,
  );
  await page
    .locator("#admin-inquiry-status")
    .filter({ hasText: "対応済みのお問い合わせはありません。" })
    .waitFor();
  await page.locator("#admin-inquiry-tab-open").click();
  await list.locator(".admin-card").first().waitFor();
  assert.equal(await list.locator(".admin-card").count(), 2);

  const stored = await page.evaluate(() => [
    localStorage.length,
    sessionStorage.length,
    document.cookie,
  ]);
  assert.deepEqual(stored, [0, 0, ""], "the ID token is kept in memory only");
  assert.deepEqual(problems, [], "no page errors");
  console.log(
    "inquiry admin browser walk: ok (2 inquiries, filters, resolve/reopen)",
  );
} finally {
  await browser.close();
  if (server) server.close();
}

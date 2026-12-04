// Browser walk-through of the admin page's support@ and contact@ views (/admin/).
//
// Google Identity Services and the moderation API are replaced by route
// interception, as in tests/admin-browser.mjs: GIS is a stand-in script
// that hands the page fake ID tokens, and the API is a small in-memory
// backend with the shapes of the inquiry contract (GET /admin/inquiries,
// GET /admin/inquiries/{id}, POST.../resolve, POST.../reopen,
// POST.../reply). The walk signs in, opens the support@ tab (two form
// inquiries and one mail, made up on example.com), checks the cards
// (sender, retention, the note on a mail stored in part), opens one detail
// (message, attachment name and the reply form, with the sender's chosen
// address as the default), filters by source, moves to the contact@ tab
// with the arrow keys, resolves one inquiry and reopens it again, replies
// to it from the admin page and checks the reply history shows up, and
// checks that the old #inquiries address opens support@.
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

/** Made-up inquiries (example.com), newest first within each address. */
function seedInquiries() {
  return [
    {
      id: "inq-mail-support",
      name: "Example Sender",
      email: "sender@example.com",
      kind: null,
      subject: "画面が固まります",
      message: "書き出しの途中で画面が止まります。動画を添付します。",
      attachments: [],
      source: "mail",
      toAddress: "support",
      status: "open",
      truncated: true,
      receivedAt: "2026-12-04T01:00:00.000Z",
      deleteAt: "2027-12-04T01:00:00.000Z",
    },
    {
      id: "inq-20261119-1424",
      name: "山田 花子",
      email: "hanako@example.com",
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
      name: "山田 花子",
      email: "hanako@example.com",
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
    {
      id: "inq-mail-contact",
      name: "佐藤 一郎",
      email: "ichiro@example.com",
      kind: null,
      subject: "撮影のご相談",
      message: "はじめまして。作品の撮影についてご相談があります。",
      attachments: [{ name: "plan.pdf", type: "application/pdf", size: 52000 }],
      source: "mail",
      toAddress: "contact",
      status: "open",
      truncated: false,
      receivedAt: "2026-12-03T09:30:00.000Z",
      deleteAt: "2027-12-03T09:30:00.000Z",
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
      /^admin\/inquiries\/([^/]+)(?:\/(resolve|reopen|reply))?$/,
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
      if (method === "POST" && match[2] === "reply") {
        if (
          typeof body.text !== "string" ||
          !body.text.trim() ||
          ![
            "support@miranima-studio.com",
            "contact@miranima-studio.com",
          ].includes(body.from)
        )
          return [400, { error: "bad reply", code: "INVALID_REPLY" }];
        inquiry.replies = [
          ...(inquiry.replies ?? []),
          {
            from: body.from,
            text: body.text.trim(),
            sentAt: new Date().toISOString(),
            sentBy: "test-moderator@miranima-studio.com",
          },
        ];
        inquiry.status = "resolved";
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

  // ---- support@: two form inquiries and one mail ---------------------------
  await page.locator("#admin-view-tab-inquiries-support").click();
  assert.equal(new URL(page.url()).hash, "#inquiries-support");
  assert.equal(
    await page.locator("#admin-view-inquiries-contact").isHidden(),
    true,
  );
  const list = page.locator("#admin-inquiry-support-list");
  await list
    .locator(".admin-card", {
      hasText: "【NIARIM お問い合わせ】使い方について",
    })
    .waitFor();
  assert.equal(await list.locator(".admin-card").count(), 3);
  assert.equal(
    await page.locator("#admin-inquiry-support-summary").textContent(),
    "表示中：3件",
  );
  const lists = backend.log.filter(
    (entry) => entry.path === "/admin/inquiries",
  );
  assert.ok(lists.length > 0);
  assert.ok(
    lists.every((entry) => entry.query.toAddress === "support"),
    "the support@ view asks for support@ only",
  );
  const usage = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】使い方について",
  });
  assert.match(await usage.textContent(), /お名前：山田 花子/);
  assert.match(
    await usage.textContent(),
    /メールアドレス：hanako@example\.com/,
  );
  assert.match(await usage.textContent(), /使い方について/);
  assert.match(await usage.textContent(), /2026\/11\/19（木）14:17/);
  // Stored inquiries are deleted a year after receipt (DynamoDB TTL).
  assert.match(await usage.textContent(), /保存期限：2027\/11\/19（金）14:17/);
  assert.match(await usage.textContent(), /テストテスト/);
  assert.match(await usage.textContent(), /未対応/);
  assert.match(await usage.textContent(), /送信元：フォーム/);
  // The tab says the address; the cards do not repeat it.
  assert.doesNotMatch(await usage.textContent(), /宛先：/);
  const other = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】その他",
  });
  assert.match(await other.textContent(), /2026\/11\/19（木）14:24/);
  // Rows stored before the retention have no deletion time.
  assert.doesNotMatch(await other.textContent(), /保存期限/);
  assert.match(await other.textContent(), /動作確認のためのテスト送信です/);

  // A mail sent straight to support@: its subject and sender, and the note
  // that only part of it was stored.
  const mail = list.locator(".admin-card", { hasText: "画面が固まります" });
  assert.match(await mail.textContent(), /送信元：メール/);
  assert.match(
    await mail.textContent(),
    /差出人：Example Sender <sender@example\.com>/,
  );
  assert.doesNotMatch(await mail.textContent(), /お名前：|メールアドレス：/);
  assert.match(await mail.textContent(), /保存期限：2027\/12\/04（土）10:00/);
  assert.match(
    await mail.textContent(),
    /メールが大きいため、本文や添付ファイルの一覧は一部だけを保存しています。/,
  );
  assert.doesNotMatch(await usage.textContent(), /一部だけを保存/);

  // ---- Detail: full message, attachment, reply form ---------------------
  await usage.getByRole("button", { name: "詳細を見る" }).click();
  await list
    .locator(".admin-card", {
      hasText: "スクリーンショット2026-11-13 155517.png",
    })
    .waitFor();
  assert.match(await usage.textContent(), /返信先：hanako@example\.com/);
  assert.match(await usage.textContent(), /送信元アドレス/);
  assert.equal(
    await usage
      .locator("input[type='radio'][value='support@miranima-studio.com']")
      .isChecked(),
    true,
    "the sender's chosen address (support) is the default",
  );
  assert.equal(
    await usage
      .locator("input[type='radio'][value='contact@miranima-studio.com']")
      .isChecked(),
    false,
  );
  assert.equal(await usage.locator("textarea").count(), 1);
  assert.equal(
    await usage.getByRole("button", { name: "送信内容を確認する" }).count(),
    1,
  );
  assert.equal(
    await usage.getByRole("button", { name: "メールアプリで返信する" }).count(),
    1,
  );
  await page.screenshot({ path: `${shotDir}/inquiry-admin-detail.png` });
  await usage.getByRole("button", { name: "詳細を閉じる" }).click();
  assert.equal(
    await usage.locator("text=スクリーンショット2026-11-13 155517.png").count(),
    0,
  );

  // ---- Source filter -----------------------------------------------------
  assert.equal(await page.locator("#admin-inquiry-to-address").count(), 0);
  await page.locator("#admin-inquiry-support-source").selectOption("mail");
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 1,
  );
  assert.equal(
    await list.locator(".admin-card", { hasText: "画面が固まります" }).count(),
    1,
  );
  await page.locator("#admin-inquiry-support-source").selectOption("form");
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 2,
  );
  await page.locator("#admin-inquiry-support-source").selectOption("all");
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 3,
  );

  await page.screenshot({ path: `${shotDir}/inquiry-admin-list.png` });

  // ---- contact@ with the keyboard (arrow keys, like the other tabs) -------
  await page.locator("#admin-view-tab-inquiries-support").focus();
  await page.keyboard.press("ArrowRight");
  const contactTab = page.locator("#admin-view-tab-inquiries-contact");
  assert.equal(await contactTab.getAttribute("aria-selected"), "true");
  assert.equal(await contactTab.getAttribute("tabindex"), "0");
  assert.equal(
    await page
      .locator("#admin-view-tab-inquiries-support")
      .getAttribute("tabindex"),
    "-1",
  );
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    "admin-view-tab-inquiries-contact",
  );
  assert.equal(new URL(page.url()).hash, "#inquiries-contact");
  assert.equal(
    await page.locator("#admin-view-inquiries-support").isHidden(),
    true,
  );
  const contactList = page.locator("#admin-inquiry-contact-list");
  const contactMail = contactList.locator(".admin-card", {
    hasText: "撮影のご相談",
  });
  await contactMail.waitFor();
  assert.equal(await contactList.locator(".admin-card").count(), 1);
  assert.match(
    await contactMail.textContent(),
    /差出人：佐藤 一郎 <ichiro@example\.com>/,
  );
  assert.doesNotMatch(await contactMail.textContent(), /一部だけを保存/);
  // A mail to contact@ is answered from contact@ unless the admin changes it.
  await contactMail.getByRole("button", { name: "詳細を見る" }).click();
  await contactMail
    .locator("input[type='radio'][value='contact@miranima-studio.com']")
    .waitFor();
  assert.equal(
    await contactMail
      .locator("input[type='radio'][value='contact@miranima-studio.com']")
      .isChecked(),
    true,
    "a mail to contact@ is answered from contact@ by default",
  );
  assert.equal(
    await contactMail
      .locator("input[type='radio'][value='support@miranima-studio.com']")
      .isChecked(),
    false,
  );
  await contactMail.getByRole("button", { name: "詳細を閉じる" }).click();
  assert.ok(
    backend.log.some(
      (entry) =>
        entry.path === "/admin/inquiries" &&
        entry.query.toAddress === "contact",
    ),
    "the contact@ view asks for contact@",
  );
  await page.screenshot({ path: `${shotDir}/inquiry-admin-contact.png` });
  // The status tabs inside the view: arrows move and the list follows.
  await page.locator("#admin-inquiry-contact-tab-open").focus();
  await page.keyboard.press("End");
  assert.equal(
    await page
      .locator("#admin-inquiry-contact-tab-all")
      .getAttribute("aria-selected"),
    "true",
  );
  assert.equal(
    await contactList.getAttribute("aria-labelledby"),
    "admin-inquiry-contact-tab-all",
  );
  await page.keyboard.press("Home");
  assert.equal(
    await contactList.getAttribute("aria-labelledby"),
    "admin-inquiry-contact-tab-open",
  );
  await contactMail.waitFor();
  await page.locator("#admin-view-tab-inquiries-contact").focus();
  await page.keyboard.press("ArrowLeft");
  assert.equal(
    await page
      .locator("#admin-view-tab-inquiries-support")
      .getAttribute("aria-selected"),
    "true",
  );
  await list.locator(".admin-card").first().waitFor();
  assert.equal(await list.locator(".admin-card").count(), 3);

  // ---- Resolve, then reopen ----------------------------------------------
  await usage.getByRole("button", { name: "対応済みにする" }).click();
  await page.locator("#admin-confirm").waitFor();
  await page.locator("#admin-confirm-submit").click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 2,
  );
  assert.equal(
    await page.locator("#admin-inquiry-support-summary").textContent(),
    "表示中：2件",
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
  await page.locator("#admin-inquiry-support-tab-resolved").click();
  assert.equal(
    await list.getAttribute("aria-labelledby"),
    "admin-inquiry-support-tab-resolved",
  );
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
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 0,
  );
  await page
    .locator("#admin-inquiry-support-status")
    .filter({ hasText: "対応済みのお問い合わせはありません。" })
    .waitFor();
  await page.locator("#admin-inquiry-support-tab-open").click();
  await list.locator(".admin-card").first().waitFor();
  assert.equal(await list.locator(".admin-card").count(), 3);
  // contact@ was not touched.
  assert.equal(
    backend.log.filter((entry) => entry.path.includes("inq-mail-contact"))
      .length,
    0,
  );

  // ---- Reply from the admin page ---------------------------------------
  await usage.getByRole("button", { name: "詳細を見る" }).click();
  await usage.locator("textarea").fill("確認しました。対応いたします。");
  await usage.getByRole("button", { name: "送信内容を確認する" }).click();
  await page.locator("#admin-confirm").waitFor();
  const confirmText = await page.locator("#admin-confirm").textContent();
  assert.match(confirmText, /返信先：hanako@example\.com/);
  assert.match(confirmText, /送信元：support@miranima-studio\.com/);
  assert.match(confirmText, /確認しました。対応いたします。/);
  await page.locator("#admin-confirm-submit").click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#admin-inquiry-support-list .admin-card")
        .length === 2,
  );
  assert.ok(
    backend.log.some(
      (entry) =>
        entry.method === "POST" &&
        entry.path === "/admin/inquiries/inq-20261119-1417/reply" &&
        entry.status === 200 &&
        entry.body.from === "support@miranima-studio.com" &&
        entry.body.text === "確認しました。対応いたします。",
    ),
    "reply was posted",
  );
  await page.locator("#admin-inquiry-support-tab-resolved").click();
  const replied = list.locator(".admin-card", {
    hasText: "【NIARIM お問い合わせ】使い方について",
  });
  await replied.waitFor();
  await replied.getByRole("button", { name: "詳細を見る" }).click();
  await replied
    .locator(".admin-replies", { hasText: "確認しました。対応いたします。" })
    .waitFor();
  assert.match(await replied.textContent(), /返信の履歴/);
  assert.match(
    await replied.textContent(),
    /送信元：support@miranima-studio\.com/,
  );
  assert.match(await replied.textContent(), /確認しました。対応いたします。/);

  const stored = await page.evaluate(() => [
    localStorage.length,
    sessionStorage.length,
    document.cookie,
  ]);
  assert.deepEqual(stored, [0, 0, ""], "the ID token is kept in memory only");
  assert.deepEqual(problems, [], "no page errors");
  // The old address of the single inquiries view opens support@.
  // (From /admin/#inquiries-support this is a jump within the page, so
  // load the page again.)
  await page.goto(`${base}/admin/#inquiries`);
  await page.reload();
  await page.waitForFunction(
    () =>
      document
        .getElementById("admin-view-tab-inquiries-support")
        ?.getAttribute("aria-selected") === "true",
  );
  assert.equal(new URL(page.url()).hash, "#inquiries-support");
  assert.deepEqual(problems, [], "no page errors after reload");
  console.log(
    "inquiry admin browser walk: ok (support@ 3, contact@ 1, keyboard, filters, resolve/reopen, reply)",
  );
} finally {
  await browser.close();
  if (server) server.close();
}

// Unit tests for the moderation admin page's helpers (public/js/admin-core.js):
// the API client, the business-day count in Japan time and the safe handling
// of report, work and account text and URLs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const A = require("../public/js/admin-core.js");

const BASE = "https://api.example.invalid/";
const REPORT_ID = "V09SSyNhYmNkZWZnaGlqawpSRVBPUlQ";
const USER = "N" + "0123456789abcdef".repeat(2);

function fakeFetch(handler) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: new URL(url), init });
    const result = await handler(new URL(url), init, calls.length);
    if (result instanceof Error) throw result;
    const { status = 200, body = {} } = result;
    return new Response(
      typeof body === "string" ? body : JSON.stringify(body),
      {
        status,
        headers: { "content-type": "application/json; charset=utf-8" },
      },
    );
  };
  fn.calls = calls;
  return fn;
}

function client(handler, token = "id-token") {
  const fetch = fakeFetch(handler);
  return {
    api: A.createAdminApi({ baseUrl: BASE, getToken: () => token, fetch }),
    fetch,
  };
}

// ---- API client ------------------------------------------------------------

test("every admin call sends the in-memory Google ID token and no cookies", async () => {
  const { api, fetch } = client(() => ({ body: { email: "x", settings: {} } }));
  await api.me();
  const [{ url, init }] = fetch.calls;
  assert.equal(url.href, BASE + "admin/me");
  assert.equal(init.method, "GET");
  assert.equal(init.headers.Authorization, "Bearer id-token");
  assert.equal(init.credentials, "omit");
  assert.equal(init.redirect, "error");
  assert.equal(init.body, undefined);
});

test("without a token (or an expired one) nothing is sent and UNAUTHORIZED is raised", async () => {
  const { api, fetch } = client(() => ({ body: {} }), null);
  await assert.rejects(api.me(), (error) => {
    assert.equal(error.code, "UNAUTHORIZED");
    assert.equal(error.status, 401);
    assert.match(error.message, /もう一度Googleでログイン/);
    return true;
  });
  assert.equal(fetch.calls.length, 0);
});

test("POST bodies are JSON with only the documented fields", async () => {
  const { api, fetch } = client(() => ({ body: { ok: true } }));
  await api.review(REPORT_ID);
  await api.dismiss(REPORT_ID, { note: "  確認しました  " });
  await api.dismiss(REPORT_ID, { note: "   " });
  await api.hide(REPORT_ID, {
    workId: "https://youtu.be/abcdefghijk",
    note: "",
  });
  await api.unhide("abcdefghijk", { keepStrike: false, note: "異議を認めた" });
  await api.suspend(USER, { reason: " 繰り返しの違反 " });
  await api.unsuspend(USER, { resetStrikes: true });
  const sent = fetch.calls.map(({ url, init }) => [
    init.method,
    url.pathname,
    init.headers["Content-Type"],
    JSON.parse(init.body),
  ]);
  assert.deepEqual(sent, [
    ["POST", `/admin/reports/${REPORT_ID}/review`, "application/json", {}],
    [
      "POST",
      `/admin/reports/${REPORT_ID}/dismiss`,
      "application/json",
      { note: "確認しました" },
    ],
    ["POST", `/admin/reports/${REPORT_ID}/dismiss`, "application/json", {}],
    [
      "POST",
      `/admin/reports/${REPORT_ID}/hide`,
      "application/json",
      { workId: "abcdefghijk" },
    ],
    [
      "POST",
      "/admin/works/abcdefghijk/unhide",
      "application/json",
      { keepStrike: false, note: "異議を認めた" },
    ],
    [
      "POST",
      `/admin/users/${USER}/suspend`,
      "application/json",
      { reason: "繰り返しの違反" },
    ],
    [
      "POST",
      `/admin/users/${USER}/unsuspend`,
      "application/json",
      { resetStrikes: true },
    ],
  ]);
});

test("invalid input is refused before it reaches the server", async () => {
  const { api, fetch } = client(() => ({ body: { ok: true } }));
  const code = async (promise) => {
    try {
      await promise;
    } catch (error) {
      return error.code;
    }
    return "resolved";
  };
  assert.equal(
    await code(api.suspend(USER, { reason: "   " })),
    "INVALID_REASON",
  );
  assert.equal(
    await code(api.suspend(USER, { reason: "あ".repeat(501) })),
    "INVALID_REASON",
  );
  assert.equal(
    await code(api.dismiss(REPORT_ID, { note: "a".repeat(1001) })),
    "INVALID_NOTE",
  );
  assert.equal(
    await code(api.hide(REPORT_ID, { workId: "not a video" })),
    "INVALID_WORK_ID",
  );
  assert.equal("updateSettings" in api, false, "no API-key AI mode to switch");
  assert.equal(await code(api.getReport("../me")), "NOT_FOUND");
  assert.equal(await code(api.getUser("someone")), "NOT_FOUND");
  assert.equal(
    await code(api.listReports({ status: "open" })),
    "INVALID_STATUS",
  );
  assert.equal(await code(api.listReports({ limit: 51 })), "INVALID_PAGE_SIZE");
  assert.equal(fetch.calls.length, 0);
});

test("every server error code maps to a Japanese message", async () => {
  const codes = [
    [403, "ADMIN_DISABLED", /admin-emails/],
    [401, "UNAUTHORIZED", /ログイン/],
    [403, "ADMIN_FORBIDDEN", /権限がありません/],
    [409, "REPORT_RESOLVED", /対応済み/],
    [409, "REPORT_CHANGED", /ほかの操作で変わりました/],
    [409, "WORK_ID_REQUIRED", /作品のID/],
    [409, "WORK_AUTHOR_MISMATCH", /ものではありません/],
    [409, "MODERATION_CHANGED", /同時に変わりました/],
    [400, "INVALID_STATUS", /状態の指定/],
    [400, "INQUIRY_INVALID_STATUS", /お問い合わせの状態/],
    [400, "INQUIRY_INVALID_SOURCE", /お問い合わせの送信元/],
    [400, "INQUIRY_INVALID_TO_ADDRESS", /お問い合わせの宛先/],
    [400, "INVALID_PAGE_SIZE", /1〜50件/],
    [400, "INVALID_PAGE_CURSOR", /読み込み直して/],
    [400, "INVALID_NOTE", /1000文字/],
    [400, "INVALID_REASON", /1〜500文字/],
    [404, "NOT_FOUND", /見つかりません/],
  ];
  for (const [status, code, pattern] of codes) {
    const { api } = client(() => ({
      status,
      body: { error: "server text", code },
    }));
    await assert.rejects(api.me(), (error) => {
      assert.ok(error instanceof A.AdminApiError);
      assert.equal(error.status, status);
      assert.equal(error.code, code);
      assert.match(error.message, pattern, code);
      assert.doesNotMatch(error.message, /server text/);
      return true;
    });
  }
  // A code the page does not know shows the server's (Japanese) sentence.
  const unknown = client(() => ({
    status: 400,
    body: { error: "パスが長すぎます", code: "PATH_TOO_LONG" },
  }));
  await assert.rejects(unknown.api.me(), /（400）：パスが長すぎます/);
  const crash = client(() => ({ status: 500, body: "<html>oops</html>" }));
  await assert.rejects(crash.api.me(), /サーバーでエラー/);
  const offline = client(() => new TypeError("Failed to fetch"));
  await assert.rejects(
    offline.api.me(),
    (error) => error.code === "NETWORK" && /接続できません/.test(error.message),
  );
  const slow = client(() =>
    Object.assign(new Error("timeout"), { name: "TimeoutError" }),
  );
  await assert.rejects(slow.api.me(), (error) => error.code === "TIMEOUT");
  const garbage = client(() => ({ status: 200, body: "not json" }));
  await assert.rejects(
    garbage.api.me(),
    (error) => error.code === "INVALID_RESPONSE",
  );
  for (const code of Object.keys(A.ERROR_MESSAGES))
    assert.match(A.errorMessage(code, 400), /[ぁ-ん]/, code);
});

test("the pager follows nextCursor, stops at the end and never asks twice at once", async () => {
  const pages = {
    "": { reports: [{ reportId: "a" }, { reportId: "b" }], nextCursor: "c1" },
    c1: { reports: [{ reportId: "b" }, { reportId: "c" }], nextCursor: null },
  };
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  const { api, fetch } = client(async (url, init, n) => {
    if (n === 1) await gate;
    return {
      body: {
        status: "pending",
        order: "oldest",
        ...pages[url.searchParams.get("cursor") || ""],
      },
    };
  });
  const pager = A.createReportPager(api, {
    status: "pending",
    order: "oldest",
    limit: 2,
  });
  const first = pager.next();
  assert.equal(
    await pager.next(),
    null,
    "a second call while loading is refused",
  );
  release();
  assert.deepEqual(
    (await first).map((r) => r.reportId),
    ["a", "b"],
  );
  assert.equal(pager.done, false);
  assert.deepEqual(
    (await pager.next()).map((r) => r.reportId),
    ["c"],
    "duplicates are dropped",
  );
  assert.equal(pager.done, true);
  assert.deepEqual(await pager.next(), []);
  assert.equal(fetch.calls.length, 2);
  const [one, two] = fetch.calls.map(({ url }) =>
    Object.fromEntries(url.searchParams),
  );
  assert.deepEqual(one, { status: "pending", order: "oldest", limit: "2" });
  assert.deepEqual(two, {
    status: "pending",
    order: "oldest",
    limit: "2",
    cursor: "c1",
  });
});

test("a failed page can be retried from the same cursor", async () => {
  let fail = true;
  const { api, fetch } = client((url) => {
    if (url.searchParams.get("cursor") === "next" && fail) {
      fail = false;
      return { status: 400, body: { code: "INVALID_PAGE_CURSOR" } };
    }
    return {
      body: {
        reports: [{ reportId: url.searchParams.get("cursor") || "first" }],
        nextCursor: url.searchParams.get("cursor") ? null : "next",
      },
    };
  });
  const pager = A.createReportPager(api, {
    status: "resolved",
    order: "newest",
  });
  await pager.next();
  await assert.rejects(
    pager.next(),
    (error) => error.code === "INVALID_PAGE_CURSOR",
  );
  assert.equal(pager.loading, false);
  assert.deepEqual(
    (await pager.next()).map((r) => r.reportId),
    ["next"],
  );
  assert.equal(fetch.calls.at(-1).url.searchParams.get("cursor"), "next");
});

// ---- Business days (Japan time) ---------------------------------------------

test("business days count Monday to Friday on the Japan-time calendar", () => {
  // 2026-11-20 is a Friday. 23:30 UTC on Thursday the 19th is already Friday in Japan.
  const friday = "2026-11-19T23:30:00Z";
  assert.equal(
    A.businessDaysWaiting(friday, "2026-11-20T14:00:00Z"),
    0,
    "Friday 23:00 JST",
  );
  assert.equal(
    A.businessDaysWaiting(friday, "2026-11-21T03:00:00Z"),
    0,
    "Saturday",
  );
  assert.equal(
    A.businessDaysWaiting(friday, "2026-11-22T14:59:00Z"),
    0,
    "Sunday 23:59 JST",
  );
  assert.equal(
    A.businessDaysWaiting(friday, "2026-11-22T15:00:00Z"),
    1,
    "Monday 00:00 JST",
  );
  assert.equal(
    A.businessDaysWaiting(friday, "2026-12-02T01:00:00Z"),
    8,
    "Wednesday after next",
  );
  // Received on a Saturday: the following Monday is day 1.
  assert.equal(
    A.businessDaysWaiting("2026-11-21T01:00:00Z", "2026-11-23T01:00:00Z"),
    1,
  );
  // A long wait uses whole weeks.
  assert.equal(
    A.businessDaysWaiting("2026-01-05T00:00:00Z", "2026-12-28T00:00:00Z"),
    255,
  );
  assert.equal(
    A.businessDaysWaiting("2026-11-20T00:00:00Z", "2026-11-19T00:00:00Z"),
    0,
  );
  assert.equal(A.businessDaysWaiting("not a date", Date.now()), null);
});

test("the 10-business-day deadline and the highlight from 8 business days", () => {
  const received = "2026-11-20T01:00:00Z"; // Friday 10:00 JST
  assert.equal(
    A.formatJstDay(A.businessDeadlineDay(received)),
    "12月4日（金）",
  );
  const at = (iso) => A.waitingInfo(received, iso);
  assert.equal(at("2026-12-01T01:00:00Z").days, 7);
  assert.equal(at("2026-12-01T01:00:00Z").level, "ok");
  assert.equal(at("2026-12-02T01:00:00Z").level, "warn");
  assert.match(
    at("2026-12-02T01:00:00Z").summary,
    /受付から8営業日・期限まであと2営業日/,
  );
  assert.match(at("2026-12-04T01:00:00Z").summary, /今日が期限です/);
  assert.equal(at("2026-12-07T01:00:00Z").level, "overdue");
  assert.match(at("2026-12-07T01:00:00Z").summary, /期限を1営業日過ぎています/);
});

test("times are shown in Japan time", () => {
  assert.equal(
    A.formatJstDateTime("2026-11-24T15:05:00Z"),
    "2026/11/25（水）00:05",
  );
  assert.equal(A.formatJstDateTime(null), "");
  assert.equal(A.formatJstDateTime("garbage"), "");
});

// ---- Text and URLs ------------------------------------------------------------

function fakeDocument() {
  class Node {
    constructor(tag) {
      this.tagName = tag;
      this.attributes = {};
      this.childNodes = [];
      this._text = null;
    }
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }
    appendChild(child) {
      this.childNodes.push(child);
      return child;
    }
    set textContent(value) {
      this.childNodes = [{ nodeType: 3, data: String(value) }];
    }
    get textContent() {
      return this.childNodes
        .map((c) => (c.nodeType === 3 ? c.data : c.textContent))
        .join("");
    }
  }
  return {
    createElement: (tag) => new Node(tag),
    createTextNode: (data) => ({ nodeType: 3, data: String(data) }),
  };
}

test("report, work and account text is only ever set as text", () => {
  const h = A.createElementFactory(fakeDocument());
  const payload = '<script>alert(1)</script><img src=x onerror="alert(2)">';
  const node = h("p", { dir: "auto" }, payload, h("span", { text: payload }));
  assert.equal(node.childNodes[0].nodeType, 3);
  assert.equal(node.childNodes[0].data, payload);
  assert.equal(node.textContent, payload + payload);
  assert.equal(node.childNodes.length, 2);
  for (const key of [
    "onerror",
    "onclick",
    "innerHTML",
    "outerHTML",
    "srcdoc",
    "style",
  ])
    assert.throws(() => h("img", { [key]: "x" }), /unsafe property/, key);
  assert.throws(() => h("script", null), /unsupported element/);
  const link = h("a", { href: "javascript:alert(1)" }, "x");
  assert.equal(link.attributes.href, undefined);
  const image = h("img", { src: "data:text/html,<script>alert(1)</script>" });
  assert.equal(image.attributes.src, undefined);
  assert.equal(
    h("a", { href: "https://www.youtube.com/watch?v=abcdefghijk" }).attributes
      .href,
    "https://www.youtube.com/watch?v=abcdefghijk",
  );
  const data = h("article", { dataset: { reportId: "r1", status: null } });
  assert.deepEqual(data.attributes, { "data-report-id": "r1" });
  assert.equal(A.text({ toString: () => "<b>" }), "");
  assert.equal(A.text(undefined), "");
  assert.equal(A.shorten("あいうえお🎨か", 6), "あいうえお🎨…");
});

test("links and images accept only http(s), and thumbnails only YouTube's image hosts", () => {
  for (const bad of [
    "javascript:alert(1)",
    "data:image/png;base64,AAAA",
    "vbscript:x",
    "//evil.example/x",
    "/relative",
    "https://user:pass@example.com/",
    " ",
    42,
    null,
  ])
    assert.equal(A.safeHttpUrl(bad), null, String(bad));
  assert.equal(
    A.safeHttpUrl("http://example.com/a?b=1"),
    "http://example.com/a?b=1",
  );
  assert.equal(
    A.safeThumbnailUrl("https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg"),
    "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg",
  );
  assert.equal(
    A.safeThumbnailUrl("http://img.youtube.com/vi/abcdefghijk/0.jpg"),
    "https://img.youtube.com/vi/abcdefghijk/0.jpg",
  );
  for (const bad of [
    "https://evil.example/track.png",
    "https://i.ytimg.com.evil.example/x.jpg",
    "https://i.ytimg.com:8443/x.jpg",
    "javascript:alert(1)",
  ])
    assert.equal(A.safeThumbnailUrl(bad), null, bad);
  assert.equal(
    A.safeThumbnailUrl("https://evil.example/x.png", "abcdefghijk"),
    "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg",
  );
  assert.equal(A.safeThumbnailUrl(null, "<bad>"), null);
  assert.equal(
    A.safeYoutubeUrl("https://evil.example/watch?v=abcdefghijk", "abcdefghijk"),
    "https://www.youtube.com/watch?v=abcdefghijk",
  );
  assert.equal(
    A.safeYoutubeUrl("https://youtu.be/abcdefghijk"),
    "https://youtu.be/abcdefghijk",
  );
  assert.equal(A.safeYoutubeUrl("javascript:alert(1)", "bad"), null);
  for (const [input, id] of [
    ["abcdefghijk", "abcdefghijk"],
    [" https://www.youtube.com/watch?v=abc_efg-ijk&t=3 ", "abc_efg-ijk"],
    ["https://youtu.be/abcdefghijk?si=x", "abcdefghijk"],
    ["https://youtube.com/shorts/abcdefghijk", "abcdefghijk"],
    ["https://evil.example/watch?v=abcdefghijk", null],
    ["abcdefghij", null],
  ])
    assert.equal(A.parseWorkId(input), id, input);
});

test("a reply mailto cannot smuggle Bcc or body headers in the address", () => {
  // "?", "&" and "=" are legal in a local part, and the contact form
  // accepts this address; unencoded it opened the owner's mail app with a
  // sender-chosen Bcc and body.
  const url = A.mailtoUrl(
    "a?bcc=victim%40example.com&body=pwned@evil.example",
    '"><svg onload=alert(1)>',
  );
  const parsed = new URL(url);
  assert.equal(parsed.protocol, "mailto:");
  assert.deepEqual([...parsed.searchParams.keys()], ["subject"]);
  assert.equal(
    parsed.searchParams.get("subject"),
    'Re: "><svg onload=alert(1)>',
  );
  assert.equal(
    decodeURIComponent(parsed.pathname),
    "a?bcc=victim%40example.com&body=pwned@evil.example",
  );
  assert.equal(
    A.mailtoUrl("user+tag@example.co.jp", "件名"),
    "mailto:user%2Btag@example.co.jp?subject=Re%3A%20%E4%BB%B6%E5%90%8D",
  );
  assert.equal(
    A.mailtoUrl("user@example.co.jp", ""),
    "mailto:user@example.co.jp",
  );
  for (const bad of [
    "",
    "no-at-sign",
    "a@b@c.example",
    "a b@example.com",
    "<a@example.com>",
    null,
    42,
  ])
    assert.equal(A.mailtoUrl(bad, "x"), null, String(bad));
});

test("AI triage, AI mode and token expiry are read defensively", () => {
  assert.equal(A.aiTriageView(null).summary, "AI判定なし");
  assert.equal(
    A.aiTriageView({ status: "refused", triagedAt: "x" }).summary,
    "AIが判定できませんでした（人の確認が必要）",
  );
  assert.match(A.aiTriageView({ status: "failed" }).summary, /人の確認が必要/);
  const ok = A.aiTriageView({
    status: "ok",
    severity: "critical",
    category: "privacy",
    recommendedAction: "hide",
    rationale: "<b>住所</b>",
    triagedAt: "2026-11-24T15:05:00Z",
  });
  assert.equal(
    ok.summary,
    "重大度：重大・分類：個人情報・推奨：非表示をすすめる",
  );
  assert.equal(ok.rationale, "<b>住所</b>");
  assert.equal(A.aiModeOptions, undefined, "no API-key AI mode");
  const payload = Buffer.from(
    JSON.stringify({ exp: 1800000000, name: "テスト" }),
  ).toString("base64url");
  assert.equal(A.tokenExpiry(`x.${payload}.y`), 1800000000 * 1000);
  assert.equal(A.tokenExpiry("garbage"), null);
  assert.equal(A.tokenExpiry(undefined), null);
});

// ---- Triage key ---------------------------------------------------------------

test("the triage token endpoints use the documented paths and bodies", async () => {
  const { api, fetch } = client((url) => {
    if (url.pathname === "/admin/triage/token")
      return {
        body: {
          token: "nt_secret",
          createdAt: "2026-11-25T01:00:00Z",
          settings: { triageBot: { configured: true } },
        },
      };
    return { body: { ok: true, settings: {} } };
  });
  assert.equal((await api.createTriageToken()).token, "nt_secret");
  await api.revokeTriageToken();
  assert.deepEqual(
    fetch.calls.map(({ url, init }) => [
      init.method,
      url.pathname + url.search,
      init.headers.Authorization,
      init.body === undefined ? undefined : JSON.parse(init.body),
    ]),
    [
      ["POST", "/admin/triage/token", "Bearer id-token", {}],
      ["POST", "/admin/triage/token/revoke", "Bearer id-token", {}],
    ],
  );
});

test("the triage token call refuses a bad response", async () => {
  const code = async (promise) => {
    try {
      await promise;
    } catch (error) {
      return error.code;
    }
    return "resolved";
  };
  // A response without the key is not shown.
  const empty = client(() => ({ body: { ok: true } })).api;
  assert.equal(await code(empty.createTriageToken()), "INVALID_RESPONSE");
});

test("the AI triage line names who wrote it", () => {
  const base = {
    status: "ok",
    severity: "low",
    category: "none",
    recommendedAction: "keep",
    rationale: "問題なし",
    triagedAt: "2026-11-24T15:05:00Z",
  };
  const view = (extra) => A.aiTriageView({ ...base, ...extra });
  assert.equal(view({}).sourceLabel, "AI", "no source is plain AI");
  assert.equal(view({ source: "api" }).sourceLabel, "AI", "no API key is used");
  assert.equal(
    view({ source: "subscription" }).sourceLabel,
    "AI（自動の下見）",
  );
  assert.equal(view({ source: "chat" }).sourceLabel, "AI（チャット）");
  assert.equal(view({ source: "<b>x</b>" }).source, "unknown");
  assert.equal(
    view({ source: "chat", model: "some-model" }).byline,
    "判定：AI（チャット）・2026/11/25（水）00:05・some-model",
  );
  assert.equal(
    view({ source: "subscription", triagedAt: null }).byline,
    "判定：AI（自動の下見）",
  );
  assert.equal(
    view({ source: "chat" }).line,
    "AI（チャット）：重大度：低・分類：該当なし・推奨：掲載のままでよい",
  );
  assert.equal(
    A.aiTriageView({ status: "refused", source: "subscription" }).line,
    "AI（自動の下見）：AIが判定できませんでした（人の確認が必要）",
  );
  assert.deepEqual(
    [A.aiTriageView(null).byline, A.aiTriageView(null).line],
    ["", "AI：AI判定なし"],
  );
});

test("the triage key's state reads an old backend as not set", () => {
  for (const bot of [undefined, null, "yes", {}, { configured: "true" }])
    assert.deepEqual(A.triageBotView(bot), {
      configured: false,
      label: "未設定",
      details: [],
    });
  assert.deepEqual(
    A.triageBotView({
      configured: true,
      createdAt: "2026-11-24T15:05:00Z",
      createdBy: "owner",
      lastUsedAt: "2026-11-25T03:30:00Z",
    }),
    {
      configured: true,
      label: "設定済み",
      details: [
        "作った日時：2026/11/25（水）00:05（owner）",
        "最後に使われた日時：2026/11/25（水）12:30",
      ],
    },
  );
  assert.deepEqual(
    A.triageBotView({ configured: true, createdAt: null, lastUsedAt: null })
      .details,
    ["作った日時：不明", "まだ使われていません"],
  );
  assert.equal(
    A.hostOf("https://abc.lambda-url.ap-northeast-1.on.aws/"),
    "abc.lambda-url.ap-northeast-1.on.aws",
  );
  assert.equal(A.hostOf("javascript:alert(1)"), "");
});

test("the page's scripts have no HTML sinks and keep the token out of storage", () => {
  for (const file of [
    "public/js/admin.js",
    "public/js/admin-core.js",
    "public/js/admin-gifts.js",
    "public/js/admin-inquiries.js",
  ]) {
    const source = readFileSync(
      new URL("../" + file, import.meta.url),
      "utf8",
    ).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    for (const sink of [
      /\.innerHTML\b/,
      /\.outerHTML\b/,
      /insertAdjacentHTML/,
      /document\.write/,
      /\beval\(/,
      /new Function\(/,
      /localStorage/,
      /sessionStorage/,
      /indexedDB/,
      /document\.cookie/,
    ])
      assert.doesNotMatch(source, sink, `${file}: ${sink}`);
  }
  const html = readFileSync(
    new URL("../public/admin/index.html", import.meta.url),
    "utf8",
  );
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(html, /<html lang="ja">/);
  assert.doesNotMatch(
    html,
    /<script(?![^>]*\bsrc=)[^>]*>/,
    "no inline scripts (CSP)",
  );
  assert.doesNotMatch(html, /\son\w+=/i, "no inline event handlers");
  assert.doesNotMatch(html, /@[\w-]+\.[a-z]/i, "no email address in the page");
});

// ---- Opal coupons and presents ------------------------------------------------

const NOW = Date.parse("2026-11-27T01:00:00Z"); // 10:00 in Japan

test("the gift endpoints use the documented paths, bodies and token", async () => {
  const { api, fetch } = client((url, init) => {
    const path = url.pathname;
    if (init.method === "GET")
      return {
        body: path.endsWith("coupons")
          ? { coupons: [], nextCursor: null }
          : { presents: [], nextCursor: null },
      };
    if (path.endsWith("/deactivate"))
      return {
        body: path.includes("coupons")
          ? { ok: true, coupon: { code: "WELCOME2027" } }
          : { ok: true, present: { id: "mhx1y2z3a01234567" } },
      };
    return {
      body: path.endsWith("coupons")
        ? { ok: true, coupon: { code: "ABCDEFGHJKMN" } }
        : { ok: true, present: { id: "mhx1y2z3a01234567" } },
    };
  });
  await api.listCoupons({ cursor: "c1" });
  await api.listPresents();
  await api.createCoupon({
    coins: 500,
    validUntil: "2027-01-31T23:59:59+09:00",
  });
  await api.createPresent({
    coins: 1,
    title: "t",
    claimUntil: "2027-01-31T23:59:59+09:00",
  });
  await api.deactivateCoupon("WELCOME2027");
  await api.deactivatePresent("mhx1y2z3a01234567");
  assert.deepEqual(
    fetch.calls.map(({ url, init }) => [
      init.method,
      url.pathname + url.search,
    ]),
    [
      ["GET", "/admin/gifts/coupons?limit=50&cursor=c1"],
      ["GET", "/admin/gifts/presents?limit=50"],
      ["POST", "/admin/gifts/coupons"],
      ["POST", "/admin/gifts/presents"],
      ["POST", "/admin/gifts/coupons/WELCOME2027/deactivate"],
      ["POST", "/admin/gifts/presents/mhx1y2z3a01234567/deactivate"],
    ],
  );
  for (const { init } of fetch.calls) {
    assert.equal(init.headers.Authorization, "Bearer id-token");
    assert.equal(init.credentials, "omit");
  }
  assert.deepEqual(JSON.parse(fetch.calls[2].init.body), {
    coins: 500,
    validUntil: "2027-01-31T23:59:59+09:00",
  });
  assert.equal(fetch.calls[4].init.body, "{}");
});

test("gift calls refuse bad ids before sending and bad answers after", async () => {
  const { api, fetch } = client(() => ({ body: { ok: true } }));
  await assert.rejects(
    api.deactivateCoupon("welcome-2027"),
    (e) => e.code === "NOT_FOUND",
  );
  await assert.rejects(
    api.deactivateCoupon("../x"),
    (e) => e.code === "NOT_FOUND",
  );
  await assert.rejects(
    api.deactivatePresent("N" + "a".repeat(32)),
    (e) => e.code === "NOT_FOUND",
  );
  await assert.rejects(
    api.listCoupons({ limit: 51 }),
    (e) => e.code === "INVALID_PAGE_SIZE",
  );
  assert.equal(fetch.calls.length, 0);
  await assert.rejects(
    api.createCoupon({ coins: 1 }),
    (e) => e.code === "INVALID_RESPONSE",
  );
  await assert.rejects(
    api.listPresents(),
    (e) => e.code === "INVALID_RESPONSE",
  );
});

test("gift error codes map to Japanese and keep what the server said", async () => {
  for (const [status, code, pattern] of [
    [400, "GIFT_INVALID_COINS", /1〜1,000,000/],
    [400, "GIFT_INVALID_TIME", /日本時間/],
    [400, "GIFT_INVALID_WINDOW", /366日以内/],
    [400, "GIFT_INVALID_ELIGIBILITY", /対象のアカウント/],
    [400, "GIFT_INVALID_TEXT", /80文字/],
    [400, "GIFT_INVALID_LIMIT", /10,000,000/],
    [400, "COUPON_INVALID_CODE", /4〜32文字/],
    [409, "COUPON_CODE_TAKEN", /すでにあります/],
    [409, "PRESENT_LIMIT_REACHED", /20件まで/],
  ]) {
    const { api } = client(() => ({
      status,
      body: { error: "サーバーの文", code },
    }));
    await assert.rejects(api.createPresent({}), (error) => {
      assert.match(error.message, pattern, code);
      assert.equal(
        A.serverDetail(error),
        `サーバーの答え：サーバーの文（${code}）`,
      );
      return true;
    });
  }
  assert.equal(
    A.serverDetail(new A.AdminApiError({ status: 0, code: "NETWORK" })),
    "",
  );
});

test("Japan-time fields become ISO 8601 with +09:00 in any browser time zone", () => {
  assert.deepEqual(A.parseJstInput("2026-12-01T00:00"), {
    ms: Date.parse("2026-11-30T15:00:00Z"),
    iso: "2026-12-01T00:00:00+09:00",
  });
  assert.equal(
    A.parseJstInput("2027-01-31T23:59", { endOfMinute: true }).iso,
    "2027-01-31T23:59:59+09:00",
  );
  for (const bad of [
    "",
    "2026-02-30T00:00",
    "2026-12-01",
    "2026-12-01T24:00",
    "x",
  ])
    assert.equal(A.parseJstInput(bad), null, bad);
  assert.equal(A.jstInputValue(NOW), "2026-11-27T10:00");
  assert.equal(
    A.jstInputValue(Date.parse("2026-12-31T15:30:00Z")),
    "2027-01-01T00:30",
  );
});

test("a coupon form becomes the documented body", () => {
  const { body, errors } = A.buildCouponRequest(
    {
      code: " welcome－2027 ",
      coins: "１,０００",
      validFrom: "2026-11-27T10:00",
      validUntil: "2027-01-31T23:59",
      maxRedemptions: "1000",
      newAccountWithinDays: "7",
      accountCreatedFrom: "",
      accountCreatedUntil: "",
      note: "  Xの告知\r\n2行目 ",
    },
    NOW,
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(body, {
    code: "WELCOME2027",
    coins: 1000,
    validFrom: "2026-11-27T10:00:00+09:00",
    validUntil: "2027-01-31T23:59:59+09:00",
    maxRedemptions: 1000,
    eligibility: { newAccountWithinDays: 7 },
    note: "Xの告知\n2行目",
  });
  // A blank code and start are left to the server (it makes the code and
  // starts now); no eligibility means every account.
  assert.deepEqual(
    A.buildCouponRequest({ coins: "1", validUntil: "2026-11-28T10:00" }, NOW)
      .body,
    { coins: 1, validUntil: "2026-11-28T10:00:59+09:00" },
  );
});

test("a coupon form is checked against the server's limits", () => {
  const fields = (input) =>
    A.buildCouponRequest(input, NOW).errors.map((e) => e.field);
  const base = { coins: "10", validUntil: "2026-12-27T10:00" };
  assert.deepEqual(fields(base), []);
  assert.deepEqual(fields({ ...base, code: "AB1" }), ["code"]);
  assert.deepEqual(fields({ ...base, code: "A".repeat(33) }), ["code"]);
  assert.deepEqual(fields({ ...base, coins: "" }), ["coins"]);
  assert.deepEqual(fields({ ...base, coins: "0" }), ["coins"]);
  assert.deepEqual(fields({ ...base, coins: "1000001" }), ["coins"]);
  assert.deepEqual(fields({ ...base, coins: "1.5" }), ["coins"]);
  assert.deepEqual(fields({ ...base, coins: "1000000" }), []);
  assert.deepEqual(fields({ ...base, validUntil: "" }), ["validUntil"]);
  assert.deepEqual(fields({ ...base, validUntil: "2026-11-27T09:00" }), [
    "validUntil",
  ]);
  assert.deepEqual(
    fields({ ...base, validFrom: "2026-12-28T00:00" }),
    ["validUntil"],
    "the end before the start",
  );
  assert.deepEqual(
    fields({
      ...base,
      validFrom: "2026-11-27T10:00",
      validUntil: "2027-11-29T10:00",
    }),
    ["validUntil"],
    "longer than 366 days",
  );
  assert.deepEqual(
    fields({
      ...base,
      validFrom: "2026-11-27T10:00",
      validUntil: "2027-11-28T09:59",
    }),
    [],
  );
  assert.deepEqual(fields({ ...base, maxRedemptions: "0" }), [
    "maxRedemptions",
  ]);
  assert.deepEqual(fields({ ...base, maxRedemptions: "10000001" }), [
    "maxRedemptions",
  ]);
  assert.deepEqual(fields({ ...base, newAccountWithinDays: "366" }), [
    "newAccountWithinDays",
  ]);
  assert.deepEqual(
    fields({
      ...base,
      accountCreatedFrom: "2026-12-01T00:00",
      accountCreatedUntil: "2026-11-01T00:00",
    }),
    ["accountCreatedUntil"],
  );
  assert.deepEqual(fields({ ...base, note: "あ".repeat(501) }), ["note"]);
  assert.deepEqual(
    fields({ ...base, note: "😀".repeat(500) }),
    [],
    "characters, not UTF-16 units",
  );
  assert.deepEqual(fields({ ...base, note: "a\u0007b" }), ["note"]);
  // A coupon has no account list (the server refuses accountIds there).
  assert.equal(
    A.buildCouponRequest({ ...base, accountIds: "N" + "a".repeat(32) }, NOW)
      .body.eligibility,
    undefined,
  );
});

test("a present form becomes the documented body", () => {
  const ids = ["N" + "a".repeat(32), "N" + "b".repeat(32)];
  const { body, errors } = A.buildPresentRequest(
    {
      coins: "300",
      title: " メンテナンスのお詫び ",
      body: "ご不便をおかけしました。",
      translations: {
        en: { title: "Sorry", body: "" },
        ko: { title: "", body: "" },
        zh_Hant: { title: "維護致歉", body: "造成不便" },
      },
      visibleFrom: "",
      claimUntil: "2026-12-15T23:59",
      accountCreatedUntil: "2026-12-01T00:00",
      accountIds: `["${ids[0]}", "${ids[1]}"]\n${ids[0]}`,
      note: "",
    },
    NOW,
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(body, {
    coins: 300,
    title: "メンテナンスのお詫び",
    body: "ご不便をおかけしました。",
    translations: {
      en: { title: "Sorry", body: "" },
      zh_Hant: { title: "維護致歉", body: "造成不便" },
    },
    claimUntil: "2026-12-15T23:59:59+09:00",
    eligibility: {
      accountCreatedUntil: "2026-12-01T00:00:59+09:00",
      accountIds: ids,
    },
  });
});

test("a present form is checked against the server's limits", () => {
  const base = { coins: "1", title: "t", claimUntil: "2026-12-01T00:00" };
  const fields = (input) =>
    A.buildPresentRequest({ ...base, ...input }, NOW).errors.map(
      (e) => e.field,
    );
  assert.deepEqual(fields({}), []);
  assert.deepEqual(fields({ title: "  " }), ["title"]);
  assert.deepEqual(fields({ title: "あ".repeat(81) }), ["title"]);
  assert.deepEqual(fields({ body: "あ".repeat(1001) }), ["body"]);
  assert.deepEqual(
    fields({ translations: { fr: { title: "", body: "Désolé" } } }),
    ["translations.fr.title"],
  );
  assert.deepEqual(
    fields({ translations: { es: { title: "a".repeat(81), body: "" } } }),
    ["translations.es.title"],
  );
  const many = Array.from(
    { length: 101 },
    (_, i) => "N" + i.toString(16).padStart(32, "0"),
  );
  assert.deepEqual(fields({ accountIds: many.join("\n") }), ["accountIds"]);
  assert.deepEqual(fields({ accountIds: many.slice(0, 100).join(",") }), []);
  const invalid = A.buildPresentRequest(
    { ...base, accountIds: "N123\nn" + "a".repeat(32) },
    NOW,
  ).errors[0];
  assert.equal(invalid.field, "accountIds");
  assert.match(invalid.message, /N123、n/);
});

test("who may use a gift, its state and the 20-present count read plainly", () => {
  assert.equal(A.eligibilitySummary({}), "すべてのアカウント");
  assert.equal(
    A.eligibilitySummary({
      newAccountWithinDays: null,
      accountCreatedFrom: null,
      accountCreatedUntil: null,
      accountIds: null,
    }),
    "すべてのアカウント",
  );
  assert.equal(
    A.eligibilitySummary({ newAccountWithinDays: 7 }),
    "作ってから7日以内のアカウント",
  );
  assert.equal(
    A.eligibilitySummary({ accountCreatedUntil: "2026-11-30T15:00:00.000Z" }),
    "2026/12/01（火）00:00までに作ったアカウント",
  );
  assert.equal(
    A.eligibilitySummary({
      accountIds: ["N" + "a".repeat(32)],
      accountCreatedFrom: "2026-12-01T00:00:00+09:00",
    }),
    "指定した1件のアカウント、かつ2026/12/01（火）00:00以降に作ったアカウント（すべてに当てはまるもの）",
  );
  const coupon = {
    active: true,
    validFrom: "2026-11-20T00:00:00Z",
    validUntil: "2026-12-20T00:00:00Z",
    maxRedemptions: 10,
    redeemedCount: 3,
  };
  const state = (extra) => A.couponStatus({ ...coupon, ...extra }, NOW).key;
  assert.equal(state({}), "live");
  assert.equal(state({ active: false }), "inactive");
  assert.equal(state({ validUntil: "2026-11-26T00:00:00Z" }), "expired");
  assert.equal(state({ redeemedCount: 10 }), "full");
  assert.equal(state({ validFrom: "2026-11-28T00:00:00Z" }), "scheduled");
  const present = {
    active: true,
    visibleFrom: "2026-11-20T00:00:00Z",
    claimUntil: "2026-12-20T00:00:00Z",
  };
  const pstate = (extra) => A.presentStatus({ ...present, ...extra }, NOW).key;
  assert.equal(pstate({}), "live");
  assert.equal(pstate({ visibleFrom: "2026-12-01T00:00:00Z" }), "scheduled");
  assert.equal(pstate({ claimUntil: "2026-11-01T00:00:00Z" }), "expired");
  assert.equal(pstate({ active: false }), "inactive");
  assert.equal(A.presentCountsTowardLimit(present, NOW), true);
  assert.equal(
    A.presentCountsTowardLimit(
      { ...present, visibleFrom: "2026-12-01T00:00:00Z" },
      NOW,
    ),
    true,
    "a present not shown yet already takes one of the 20",
  );
  assert.equal(
    A.presentCountsTowardLimit({ ...present, active: false }, NOW),
    false,
  );
  assert.deepEqual(
    A.translationLabels({
      zh_Hant: { title: "a" },
      en: { title: "b" },
      xx: { title: "c" },
    }),
    ["英語", "中国語（繁体字）"],
  );
  assert.equal(A.displayCouponCode("ABCDEFGHJKMN"), "ABCD-EFGH-JKMN");
  assert.equal(A.displayCouponCode("WELCOME2027"), "WELCOME2027");
  assert.equal(A.displayCouponCode("ABCDEFGHJKM0"), "ABCDEFGHJKM0");
  assert.equal(A.formatCount(1234567), "1,234,567");
});

test("the gift pager reads 50 a page and never shows an item twice", async () => {
  const pages = [
    { coupons: [{ code: "AAAA" }, { code: "BBBB" }], nextCursor: "n1" },
    { coupons: [{ code: "BBBB" }, { code: "CCCC" }, null], nextCursor: null },
  ];
  const asked = [];
  const pager = A.createGiftPager(
    async (options) => {
      asked.push(options);
      return pages[asked.length - 1];
    },
    "coupons",
    (c) => c.code,
  );
  const first = pager.next();
  assert.equal(await pager.next(), null, "no second request while loading");
  assert.deepEqual(
    (await first).map((c) => c.code),
    ["AAAA", "BBBB"],
  );
  assert.deepEqual(
    (await pager.next()).map((c) => c.code),
    ["CCCC"],
  );
  assert.equal(pager.done, true);
  assert.deepEqual(asked, [
    { limit: 50, cursor: null },
    { limit: 50, cursor: "n1" },
  ]);
});

// ---- Inquiries -------------------------------------------------------------

test("the inquiry list sends the status, source and toAddress filters", async () => {
  const { api, fetch } = client(() => ({
    body: { inquiries: [], nextCursor: null },
  }));
  const page = await api.listInquiries({
    status: "all",
    source: "mail",
    toAddress: "contact",
    limit: 20,
  });
  assert.deepEqual(page, { inquiries: [], nextCursor: null });
  const [{ url, init }] = fetch.calls;
  assert.equal(
    url.href,
    BASE + "admin/inquiries?status=all&source=mail&toAddress=contact&limit=20",
  );
  assert.equal(init.method, "GET");
  assert.equal(init.headers.Authorization, "Bearer id-token");
});

test("the inquiry list rejects bad filters and a bad id without sending", async () => {
  const codeOf = async (promise) => {
    try {
      await promise;
      return null;
    } catch (error) {
      return error.code;
    }
  };
  const { api, fetch } = client(() => ({ body: { inquiries: [] } }));
  assert.equal(
    await codeOf(api.listInquiries({ status: "pending" })),
    "INQUIRY_INVALID_STATUS",
  );
  assert.equal(
    await codeOf(api.listInquiries({ source: "phone" })),
    "INQUIRY_INVALID_SOURCE",
  );
  assert.equal(
    await codeOf(api.listInquiries({ toAddress: "sales" })),
    "INQUIRY_INVALID_TO_ADDRESS",
  );
  assert.equal(
    await codeOf(api.listInquiries({ limit: 0 })),
    "INVALID_PAGE_SIZE",
  );
  assert.equal(await codeOf(api.getInquiry("../me")), "NOT_FOUND");
  assert.equal(await codeOf(api.resolveInquiry("")), "NOT_FOUND");
  assert.equal(await codeOf(api.reopenInquiry("")), "NOT_FOUND");
  assert.equal(fetch.calls.length, 0);
});

test("inquiry detail and state changes use the documented paths", async () => {
  const { api, fetch } = client(() => ({
    body: { inquiry: { id: "inq-1", status: "resolved" } },
  }));
  await api.getInquiry("inq-1");
  await api.resolveInquiry("inq-1");
  await api.reopenInquiry("inq-1");
  await api.replyInquiry("inq-1", {
    text: "ご連絡ありがとうございます。",
    from: "support@miranima-studio.com",
  });
  assert.deepEqual(
    fetch.calls.map(({ url, init }) => [
      url.href.replace(BASE, ""),
      init.method,
      init.body,
    ]),
    [
      ["admin/inquiries/inq-1", "GET", undefined],
      ["admin/inquiries/inq-1/resolve", "POST", "{}"],
      ["admin/inquiries/inq-1/reopen", "POST", "{}"],
      [
        "admin/inquiries/inq-1/reply",
        "POST",
        JSON.stringify({
          text: "ご連絡ありがとうございます。",
          from: "support@miranima-studio.com",
        }),
      ],
    ],
  );
});

test("inquiry reply rejects empty text and an unknown from without sending", async () => {
  const { api, fetch } = client(() => ({
    body: { inquiry: { id: "inq-1", status: "resolved" } },
  }));
  await assert.rejects(
    api.replyInquiry("inq-1", {
      text: "  ",
      from: "support@miranima-studio.com",
    }),
    (error) => error.code === "INQUIRY_REPLY_TEXT_REQUIRED",
  );
  await assert.rejects(
    api.replyInquiry("inq-1", { text: "hello", from: "other@example.com" }),
    (error) => error.code === "INQUIRY_INVALID_FROM",
  );
  assert.equal(fetch.calls.length, 0);
});

test("a reply is sent from the address the mail was sent to", () => {
  assert.equal(
    A.inquiryReplyFromAddress("contact"),
    "contact@miranima-studio.com",
  );
  assert.equal(
    A.inquiryReplyFromAddress("support"),
    "support@miranima-studio.com",
  );
  // Rows written before the address was recorded, and unknown values.
  assert.equal(
    A.inquiryReplyFromAddress(undefined),
    "support@miranima-studio.com",
  );
  assert.equal(
    A.inquiryReplyFromAddress("other"),
    "support@miranima-studio.com",
  );
});

test("inquiry labels fall back to the raw value", () => {
  assert.equal(A.inquiryKindLabel("usage"), "使い方について");
  assert.equal(A.inquiryKindLabel("other"), "その他");
  // A backend that stores the Japanese name itself still reads the same.
  assert.equal(A.inquiryKindLabel("使い方について"), "使い方について");
  assert.equal(A.inquiryKindLabel("unknown-kind"), "unknown-kind");
  assert.equal(A.labelOf(A.INQUIRY_STATUS_LABELS, "open"), "未対応");
  assert.equal(A.labelOf(A.INQUIRY_SOURCE_LABELS, "mail"), "メール");
  assert.equal(A.labelOf(A.INQUIRY_TO_ADDRESS_LABELS, "contact"), "contact");
  assert.equal(A.inquiryIdOf({ id: "inq-1" }), "inq-1");
  assert.equal(A.inquiryIdOf({ inquiryId: "inq-2" }), "inq-2");
  assert.equal(A.inquiryIdOf({}), null);
  assert.equal(
    A.inquiryReceivedAt({ receivedAt: "2026-11-19T05:17:00.000Z" }),
    "2026-11-19T05:17:00.000Z",
  );
  assert.equal(
    A.inquiryReceivedAt({ createdAt: "2026-11-19T05:24:00.000Z" }),
    "2026-11-19T05:24:00.000Z",
  );
});

test("attachment sizes read in bytes, kilobytes and megabytes", () => {
  assert.equal(A.formatAttachmentSize(0), "0 B");
  assert.equal(A.formatAttachmentSize(512), "512 B");
  assert.equal(A.formatAttachmentSize(1024), "1 KB");
  assert.equal(A.formatAttachmentSize(1536), "1.5 KB");
  assert.equal(A.formatAttachmentSize(2048), "2 KB");
  assert.equal(A.formatAttachmentSize(5 * 1024 * 1024), "5 MB");
  assert.equal(A.formatAttachmentSize("nope"), "");
});

test("the inquiry pager follows nextCursor and never shows one twice", async () => {
  const pages = {
    "": { inquiries: [{ id: "a" }, { id: "b" }], nextCursor: "c1" },
    c1: { inquiries: [{ id: "b" }, { id: "c" }], nextCursor: null },
  };
  const { api, fetch } = client(async (url) => ({
    body: pages[url.searchParams.get("cursor") || ""],
  }));
  const pager = A.createInquiryPager(api, {
    status: "open",
    source: "all",
    toAddress: "all",
    limit: 2,
  });
  const first = pager.next();
  assert.equal(await pager.next(), null, "no second request while loading");
  assert.deepEqual(
    (await first).map((item) => item.id),
    ["a", "b"],
  );
  assert.equal(pager.done, false);
  assert.deepEqual(
    (await pager.next()).map((item) => item.id),
    ["c"],
    "duplicates are dropped",
  );
  assert.equal(pager.done, true);
  assert.deepEqual(await pager.next(), []);
  assert.equal(fetch.calls.length, 2);
  const [one, two] = fetch.calls.map(({ url }) =>
    Object.fromEntries(url.searchParams),
  );
  assert.deepEqual(one, {
    status: "open",
    source: "all",
    toAddress: "all",
    limit: "2",
  });
  assert.deepEqual(two, {
    status: "open",
    source: "all",
    toAddress: "all",
    limit: "2",
    cursor: "c1",
  });
});

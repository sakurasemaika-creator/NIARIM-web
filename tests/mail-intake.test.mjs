// Email Worker for support@ / contact@ mail. Direct: it forwards to the
// mailbox first (when a destination is set), then stores a copy through
// POST /inquiries. Copy: another mail server keeps the mailbox and forwards a
// copy to an ingest address; the Worker only stores it.
// All addresses here are made up (example.com and the site's own domain).
import { afterEach, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { forwardDestination, handleEmail } from "../src/mail-intake.js";
import {
  htmlToText,
  MAIL_PARSE_MAX_BYTES,
  mailInbox,
  MESSAGE_MAX_LENGTH,
  readPrefix,
  TRUNCATION_MARK,
} from "../src/mail-inquiry.js";
import worker from "../src/index.js";

const MAILBOX = "owner-mailbox@example.com";
const env = {
  MAIL_FORWARD_TO: MAILBOX,
  NIARIM_PUBLIC_API_BASE_URL: "https://api.example.com/",
  INQUIRY_INGEST_SECRET: "ingest-secret",
};

let logs;
beforeEach(() => {
  logs = [];
  const keep = (...args) => logs.push(args.map(String).join(" "));
  mock.method(console, "log", keep);
  mock.method(console, "error", keep);
  mock.method(console, "warn", keep);
});
afterEach(() => mock.restoreAll());

/** A raw RFC 5322 message with CRLF line ends. */
function rawMail(headers, body) {
  return [...headers, "", ...body].join("\r\n");
}

// The top-level headers, as Email Routing hands them to the Worker.
function headersOf(raw) {
  const head = raw.split(/\r?\n\r?\n/)[0];
  const headers = new Headers();
  for (const line of head.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon > 0)
      headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return headers;
}

function emailMessage(raw, { from = "hanako@example.com", to } = {}) {
  const bytes = new TextEncoder().encode(raw);
  return {
    from,
    to: to ?? "contact@miranima-studio.com",
    raw: new Response(bytes).body,
    rawSize: bytes.byteLength,
    headers: headersOf(raw),
    forward: mock.fn(async () => ({ messageId: "<forwarded@example.com>" })),
    setReject: mock.fn(),
  };
}

function backend(status = 201) {
  return mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "x" }, { status }),
  );
}

async function deliver(message, envOverride = env) {
  const waits = [];
  await handleEmail(message, envOverride, {
    waitUntil: (promise) => waits.push(promise),
  });
  await Promise.all(waits);
  return waits;
}

function postedBody(fetch) {
  assert.equal(fetch.mock.callCount(), 1);
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://api.example.com/inquiries");
  assert.equal(init.method, "POST");
  assert.equal(init.headers["X-Inquiry-Secret"], "ingest-secret");
  assert.equal(init.redirect, "manual");
  return JSON.parse(init.body);
}

const PLAIN = rawMail(
  [
    "From: =?UTF-8?B?5bGx55SwIOiKseWtkA==?= <hanako@example.com>",
    "To: contact@miranima-studio.com",
    "Subject: =?UTF-8?B?5pKu5b2x44Gu44GU55u46KuH?=",
    "Message-ID: <20261204.0001@mail.example.com>",
    "Date: Fri, 04 Dec 2026 10:00:00 +0900",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
  ],
  ["はじめまして。", "作品の撮影についてご相談があります。"],
);

// ---- Recipient mapping and forwarding destination --------------------------

test("the envelope recipient picks the inbox; other addresses get none", () => {
  assert.equal(mailInbox("support@miranima-studio.com"), "support");
  assert.equal(mailInbox("CONTACT@Miranima-Studio.com"), "contact");
  assert.equal(mailInbox("support+billing@miranima-studio.com"), "support");
  assert.equal(mailInbox(" contact@miranima-studio.com "), "contact");
  assert.equal(mailInbox("info@miranima-studio.com"), null);
  assert.equal(mailInbox("support@example.com"), null);
  assert.equal(mailInbox("support@mail.miranima-studio.com"), null);
  assert.equal(mailInbox(""), null);
  assert.equal(mailInbox(undefined), null);
});

test("each inbox may have its own destination, else the shared one", () => {
  const both = {
    MAIL_FORWARD_TO: "shared@example.com",
    MAIL_FORWARD_TO_SUPPORT: "support-box@example.com",
    MAIL_FORWARD_TO_CONTACT: " ",
  };
  assert.equal(forwardDestination(both, "support"), "support-box@example.com");
  assert.equal(forwardDestination(both, "contact"), "shared@example.com");
  assert.equal(forwardDestination(both, null), "shared@example.com");
  assert.equal(forwardDestination({}, "support"), null);
});

// ---- Parsing ---------------------------------------------------------------

test("a plain mail is forwarded first, then stored with its fields", async () => {
  const order = [];
  const fetch = mock.method(globalThis, "fetch", async () => {
    order.push("ingest");
    return Response.json({ id: "x" }, { status: 201 });
  });
  const message = emailMessage(PLAIN);
  message.forward = mock.fn(async () => {
    order.push("forward");
  });
  const waits = await deliver(message);
  assert.equal(waits.length, 1, "ingestion runs in waitUntil");
  assert.deepEqual(order, ["forward", "ingest"]);
  assert.deepEqual(message.forward.mock.calls[0].arguments, [MAILBOX]);

  const body = postedBody(fetch);
  assert.deepEqual(Object.keys(body).sort(), [
    "attachments",
    "email",
    "message",
    "messageId",
    "name",
    "receivedAt",
    "source",
    "subject",
    "toAddress",
  ]);
  assert.equal(body.source, "mail");
  assert.equal(body.toAddress, "contact");
  assert.equal(body.name, "山田 花子");
  assert.equal(body.email, "hanako@example.com");
  assert.equal(body.subject, "撮影のご相談");
  assert.equal(
    body.message,
    "はじめまして。\n作品の撮影についてご相談があります。",
  );
  assert.deepEqual(body.attachments, []);
  assert.equal(body.messageId, "<20261204.0001@mail.example.com>");
  assert.ok(Math.abs(Date.parse(body.receivedAt) - Date.now()) < 5_000);
  assert.deepEqual(logs, ['{"mailIntake":"stored","status":201}']);
});

test("the Worker's default export takes email events", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN, { to: "support@miranima-studio.com" });
  const waits = [];
  await worker.email(message, env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  assert.equal(message.forward.mock.callCount(), 1);
  assert.equal(postedBody(fetch).toAddress, "support");
});

test("an HTML-only mail is stored as text", async () => {
  const fetch = backend();
  await deliver(
    emailMessage(
      rawMail(
        [
          "From: Sender <sender@example.com>",
          "To: support@miranima-studio.com",
          "Subject: HTML only",
          "Message-ID: <html.1@mail.example.com>",
          "MIME-Version: 1.0",
          "Content-Type: text/html; charset=utf-8",
        ],
        [
          "<html><head><title>t</title><style>p{color:red}</style></head><body>",
          "<p>こんにちは&nbsp;&amp;<br>二行目</p><script>alert(1)</script>",
          "<ul><li>一つ目</li><li>二つ目</li></ul><p>&#x1F3A8; &lt;tag&gt;</p>",
          "</body></html>",
        ],
      ),
      { from: "sender@example.com", to: "support@miranima-studio.com" },
    ),
  );
  assert.equal(
    postedBody(fetch).message,
    "こんにちは &\n二行目\n\n- 一つ目\n- 二つ目\n\n🎨 <tag>",
  );
});

test("htmlToText keeps text and drops markup, scripts and comments", () => {
  assert.equal(
    htmlToText("<div>a<!-- secret --></div><div>b</div><td>c</td><td>d</td>"),
    "a\n\nb\nc d",
  );
  assert.equal(
    htmlToText("&bogus; &#0; &#xD800; &quot;x&quot;"),
    '&bogus; &#0; &#xD800; "x"',
  );
});

test("attachments are sent as name, type and size only", async () => {
  const fetch = backend();
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13,
  ]);
  const raw = rawMail(
    [
      "From: Sender <sender@example.com>",
      "To: contact@miranima-studio.com",
      "Subject: =?UTF-8?Q?=E8=B3=87=E6=96=99?=",
      "Message-ID: <att.1@mail.example.com>",
      "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="b1"',
    ],
    [
      "--b1",
      'Content-Type: multipart/related; boundary="b2"',
      "",
      "--b2",
      "Content-Type: text/html; charset=utf-8",
      "",
      '<p>資料を送ります。<img src="cid:logo@example.com"></p>',
      "--b2",
      "Content-Type: image/png",
      "Content-ID: <logo@example.com>",
      "Content-Disposition: inline",
      "Content-Transfer-Encoding: base64",
      "",
      png.toString("base64"),
      "--b2--",
      "--b1",
      'Content-Type: application/pdf; name="=?UTF-8?B?5LyB55S75pu4LnBkZg==?="',
      'Content-Disposition: attachment; filename="=?UTF-8?B?5LyB55S75pu4LnBkZg==?="',
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from("%PDF-1.7 example").toString("base64"),
      "--b1",
      "Content-Type: image/png",
      'Content-Disposition: attachment; filename="../../etc/‮evil.png"',
      "Content-Transfer-Encoding: base64",
      "",
      png.toString("base64"),
      "--b1",
      "Content-Type: application/octet-stream",
      "Content-Disposition: attachment",
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from("xyz").toString("base64"),
      "--b1--",
    ],
  );
  await deliver(emailMessage(raw, { from: "sender@example.com" }));
  const body = postedBody(fetch);
  assert.equal(body.subject, "資料");
  assert.equal(body.message, "資料を送ります。");
  assert.deepEqual(body.attachments, [
    { name: "企画書.pdf", type: "application/pdf", size: 16 },
    { name: "evil.png", type: "image/png", size: png.length },
    { name: "attachment-3", type: "application/octet-stream", size: 3 },
  ]);
  const sent = fetch.mock.calls[0].arguments[1].body;
  assert.doesNotMatch(sent, /iVBOR|JVBER|base64/);
  assert.equal(body.truncated, undefined);
});

// ---- Truncation ------------------------------------------------------------

test("a long body is cut to the backend limit with a mark", async () => {
  const fetch = backend();
  // The cut falls between the two halves of the first emoji.
  const long =
    "あ".repeat(MESSAGE_MAX_LENGTH - TRUNCATION_MARK.length - 1) +
    "😀".repeat(TRUNCATION_MARK.length);
  await deliver(
    emailMessage(
      rawMail(
        [
          "From: sender@example.com",
          "To: contact@miranima-studio.com",
          `Subject: =?UTF-8?B?${Buffer.from("件".repeat(600)).toString("base64")}?=`,
          "Message-ID: <long.1@mail.example.com>",
          "Content-Type: text/plain; charset=utf-8",
        ],
        [long],
      ),
      { from: "sender@example.com" },
    ),
  );
  const body = postedBody(fetch);
  assert.ok(body.message.length <= MESSAGE_MAX_LENGTH);
  assert.ok(body.message.endsWith("あ" + TRUNCATION_MARK));
  // No lone surrogate before the mark.
  assert.doesNotMatch(body.message, /[\ud800-\udbff](?![\udc00-\udfff])/);
  assert.ok(body.subject.length <= 500);
  assert.ok(body.subject.endsWith("…"));
  assert.equal(body.truncated, true);
  assert.equal(body.name, "");
});

test("only the head of a large mail is read; its last attachment is dropped", async () => {
  const fetch = backend();
  const big = Buffer.alloc(MAIL_PARSE_MAX_BYTES, 7).toString("base64");
  const raw = rawMail(
    [
      "From: Sender <sender@example.com>",
      "To: contact@miranima-studio.com",
      "Subject: big",
      "Message-ID: <big.1@mail.example.com>",
      'Content-Type: multipart/mixed; boundary="b"',
    ],
    [
      "--b",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "動画を送ります。",
      "--b",
      "Content-Type: image/png",
      'Content-Disposition: attachment; filename="small.png"',
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from("tiny").toString("base64"),
      "--b",
      "Content-Type: video/mp4",
      'Content-Disposition: attachment; filename="clip.mp4"',
      "Content-Transfer-Encoding: base64",
      "",
      ...big.match(/.{1,76}/g),
      "--b--",
    ],
  );
  await deliver(emailMessage(raw, { from: "sender@example.com" }));
  const body = postedBody(fetch);
  assert.equal(body.message, "動画を送ります。");
  assert.deepEqual(body.attachments, [
    { name: "small.png", type: "image/png", size: 4 },
  ]);
  assert.equal(body.truncated, true);
});

test("readPrefix stops at the cap and cuts at a line end", async () => {
  const text = "line one\nline two\nline three\n";
  for (const source of [
    () => new Response(text).body,
    () => new TextEncoder().encode(text),
    () => new TextEncoder().encode(text).buffer,
    () => text,
  ]) {
    const whole = await readPrefix(source(), 1000);
    assert.equal(new TextDecoder().decode(whole.bytes), text);
    assert.equal(whole.cut, false);
    const head = await readPrefix(source(), 12);
    assert.equal(new TextDecoder().decode(head.bytes), "line one\n");
    assert.equal(head.cut, true);
  }
  await assert.rejects(readPrefix(undefined, 10), TypeError);
});

// ---- Skipping --------------------------------------------------------------

const SKIPS = [
  ["own-service", { headers: ["X-Niarim-Origin: contact-form"] }],
  [
    "own-service",
    {
      headers: ["X-Niarim-Origin: moderation-notice"],
      to: "support@miranima-studio.com",
    },
  ],
  ["own-domain", { from: "support@miranima-studio.com" }],
  ["own-domain", { from: "bounce@send.miranima-studio.com" }],
  ["own-domain", { fromHeader: "NIARIM <support@miranima-studio.com>" }],
  ["bounce", { from: "" }],
  ["bounce", { from: "MAILER-DAEMON@mail.example.com" }],
  ["bounce", { fromHeader: "Mail Delivery <postmaster@example.com>" }],
  [
    "bounce",
    {
      headers: [
        'Content-Type: multipart/report; report-type=delivery-status; boundary="r"',
      ],
    },
  ],
  ["auto-submitted", { headers: ["Auto-Submitted: auto-replied"] }],
  ["auto-submitted", { headers: ["Auto-Submitted: auto-generated; owner=x"] }],
  ["bulk", { headers: ["Precedence: bulk"] }],
  ["bulk", { headers: ["Precedence: junk"] }],
  ["bulk", { headers: ["Precedence: list"] }],
  ["bulk", { headers: ["List-Id: News <news.example.com>"] }],
  ["other-recipient", { to: "info@miranima-studio.com" }],
];

for (const [reason, options] of SKIPS) {
  test(`skips ${reason}: ${JSON.stringify(options)} (still forwarded)`, async () => {
    const fetch = backend();
    const raw = rawMail(
      [
        `From: ${options.fromHeader ?? "Sender <sender@example.com>"}`,
        "To: contact@miranima-studio.com",
        "Subject: test",
        "Message-ID: <skip@mail.example.com>",
        ...(options.headers ?? ["Content-Type: text/plain; charset=utf-8"]),
      ],
      ["body"],
    );
    const message = emailMessage(raw, {
      from: options.from ?? "sender@example.com",
      to: options.to,
    });
    await deliver(message);
    assert.equal(message.forward.mock.callCount(), 1);
    assert.equal(fetch.mock.callCount(), 0);
    assert.deepEqual(logs, [
      JSON.stringify({ mailIntake: `skipped:${reason}` }),
    ]);
  });
}

test("Auto-Submitted: no is a person's mail and is stored", async () => {
  const fetch = backend();
  const raw = PLAIN.replace(
    "MIME-Version: 1.0",
    "Auto-Submitted: no\r\nMIME-Version: 1.0",
  );
  await deliver(emailMessage(raw));
  assert.equal(fetch.mock.callCount(), 1);
});

// ---- Forwarding never depends on ingestion ---------------------------------

const FAILURES = [
  [
    "backend unreachable",
    () =>
      mock.method(globalThis, "fetch", async () => {
        throw new TypeError("fetch failed: hanako@example.com");
      }),
    '{"mailIntake":"backend-unreachable:TypeError"}',
  ],
  [
    "backend rejects",
    () => backend(500),
    '{"mailIntake":"backend-rejected","status":500}',
  ],
  [
    "duplicate delivery",
    () => backend(200),
    '{"mailIntake":"duplicate","status":200}',
  ],
];

for (const [label, setup, log] of FAILURES) {
  test(`${label}: the mail is still forwarded and the handler resolves`, async () => {
    setup();
    const message = emailMessage(PLAIN);
    await deliver(message);
    assert.equal(message.forward.mock.callCount(), 1);
    assert.deepEqual(logs, [log]);
  });
}

test("an unreadable or broken mail is still forwarded", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN);
  message.raw = new ReadableStream({
    pull(controller) {
      controller.error(new Error("stream broke for hanako@example.com"));
    },
  });
  await deliver(message);
  assert.equal(message.forward.mock.callCount(), 1);
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(logs, ['{"mailIntake":"raw-unreadable:Error"}']);
});

test("ingestion off (no secret): forwarded, nothing stored", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN);
  await deliver(message, { ...env, INQUIRY_INGEST_SECRET: "" });
  assert.equal(message.forward.mock.callCount(), 1);
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(logs, ['{"mailIntake":"ingest-not-configured"}']);
});

test("a forwarding failure propagates and nothing is stored", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN);
  message.forward = mock.fn(async () => {
    throw new Error("destination address not verified");
  });
  await assert.rejects(deliver(message), /destination address not verified/);
  assert.equal(fetch.mock.callCount(), 0);
});

test("no destination: not forwarded, only stored, and the log says so", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN);
  await deliver(message, { ...env, MAIL_FORWARD_TO: undefined });
  assert.equal(message.forward.mock.callCount(), 0);
  assert.equal(postedBody(fetch).toAddress, "contact");
  assert.deepEqual(logs, [
    '{"mailIntake":"forward-not-configured"}',
    '{"mailIntake":"stored","status":201}',
  ]);
});

test("without waitUntil the handler waits for ingestion itself", async () => {
  const fetch = backend();
  const message = emailMessage(PLAIN);
  await handleEmail(message, env, undefined);
  assert.equal(fetch.mock.callCount(), 1);
});

// ---- Copies forwarded by another mail server --------------------------------

const INGEST = "inquiry-copies@ingest.example.com";
const COPY_ENV = {
  NIARIM_PUBLIC_API_BASE_URL: "https://api.example.com/",
  INQUIRY_INGEST_SECRET: "ingest-secret",
  MAIL_INGEST_ADDRESSES: `other-copies@ingest.example.com, ${INGEST}`,
};

// What the mailbox server sends on: the original mail with the delivery
// headers it added on top. Its envelope sender is the mailbox itself.
const SAKURA_COPY = [
  `Delivered-To: ${INGEST}`,
  "X-Original-To: support@miranima-studio.com",
  "Delivered-To: support@miranima-studio.com",
  PLAIN,
].join("\r\n");

function copyMessage(raw, options = {}) {
  return emailMessage(raw, {
    from: "support@miranima-studio.com",
    to: INGEST,
    ...options,
  });
}

test("a forwarded copy is stored under its original address, not forwarded", async () => {
  const fetch = backend();
  const message = copyMessage(SAKURA_COPY);
  await deliver(message, COPY_ENV);
  assert.equal(message.forward.mock.callCount(), 0);
  const body = postedBody(fetch);
  // The To header says contact@, but the copy was delivered to support@.
  assert.equal(body.toAddress, "support");
  assert.equal(body.email, "hanako@example.com");
  assert.equal(body.name, "山田 花子");
  assert.equal(body.messageId, "<20261204.0001@mail.example.com>");
  assert.deepEqual(logs, ['{"mailIntake":"stored","status":201}']);
});

test("a copy may also be forwarded when MAIL_FORWARD_TO is set", async () => {
  const fetch = backend();
  const message = copyMessage(SAKURA_COPY);
  await deliver(message, { ...COPY_ENV, MAIL_FORWARD_TO: MAILBOX });
  assert.deepEqual(message.forward.mock.calls[0].arguments, [MAILBOX]);
  assert.equal(postedBody(fetch).toAddress, "support");
});

test("a copy to an address not in MAIL_INGEST_ADDRESSES is not stored", async () => {
  const fetch = backend();
  await deliver(
    copyMessage(SAKURA_COPY, { to: "someone@ingest.example.com" }),
    COPY_ENV,
  );
  await deliver(copyMessage(SAKURA_COPY), {
    ...COPY_ENV,
    MAIL_INGEST_ADDRESSES: undefined,
  });
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(logs, [
    '{"mailIntake":"skipped:other-recipient"}',
    '{"mailIntake":"skipped:other-recipient"}',
  ]);
});

test("a copy whose original address cannot be found is not stored", async () => {
  const fetch = backend();
  const bcc = PLAIN.replace(
    "To: contact@miranima-studio.com",
    "To: undisclosed-recipients:;",
  );
  await deliver(copyMessage(`Delivered-To: ${INGEST}\r\n${bcc}`), COPY_ENV);
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(logs, ['{"mailIntake":"skipped:no-original-recipient"}']);
});

test("a form mail copied on by the mailbox server is still skipped", async () => {
  const fetch = backend();
  const form = PLAIN.replace(
    "MIME-Version: 1.0",
    "X-Niarim-Origin: contact-form\r\nMIME-Version: 1.0",
  );
  await deliver(copyMessage(`Delivered-To: ${INGEST}\r\n${form}`), COPY_ENV);
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(logs, ['{"mailIntake":"skipped:own-service"}']);
});

// ---- Logs ------------------------------------------------------------------

test("logs carry no addresses, names, subjects, bodies or Message-IDs", async () => {
  const personal = [
    "hanako@example.com",
    "山田",
    "撮影",
    "はじめまして",
    "20261204.0001",
    MAILBOX,
    "owner-mailbox",
    "ingest-secret",
  ];
  for (const setup of [
    () => backend(201),
    () => backend(400),
    () =>
      mock.method(globalThis, "fetch", async () => {
        throw new Error("hanako@example.com 撮影");
      }),
  ]) {
    logs = [];
    setup();
    await deliver(emailMessage(PLAIN));
    mock.restoreAll();
    mock.method(console, "log", (...args) => logs.push(args.join(" ")));
    mock.method(console, "error", (...args) => logs.push(args.join(" ")));
    assert.equal(logs.length, 1);
    for (const word of personal) {
      assert.ok(!logs[0].includes(word), `${word} leaked into ${logs[0]}`);
    }
  }
  logs = [];
  backend(201);
  await deliver(emailMessage(PLAIN), { ...env, MAIL_FORWARD_TO: "" });
  await deliver(copyMessage(SAKURA_COPY), COPY_ENV);
  assert.equal(logs.length, 3);
  for (const word of [...personal, INGEST, "support@miranima-studio.com"]) {
    assert.ok(!logs.join("\n").includes(word), `${word} leaked`);
  }
});

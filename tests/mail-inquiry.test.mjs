// The transport-independent part of mail intake: raw mail → inquiry payload,
// the skip rules and the original-recipient lookup for forwarded copies.
// All addresses here are made up (example.com and the site's own domain).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addressList,
  envelopeRoute,
  headerBlock,
  mailToInquiry,
  originalInbox,
  skipReason,
} from "../src/mail-inquiry.js";

const RECEIVED_AT = "2026-12-04T01:00:00.000Z";
const INGEST = "inquiry-copies@ingest.example.com";

function rawMail(headers, body = ["本文です。"]) {
  return [...headers, "", ...body].join("\r\n");
}

const BASE_HEADERS = [
  "From: Example Sender <sender@example.com>",
  "Subject: Hello",
  "Message-ID: <base.1@mail.example.com>",
  "Content-Type: text/plain; charset=utf-8",
];

const headersOf = (lines) =>
  headerBlock(new TextEncoder().encode(rawMail(lines)));

// ---- Headers ----------------------------------------------------------------

test("headerBlock unfolds lines, joins repeated headers and stops at the body", () => {
  const headers = headerBlock(
    new TextEncoder().encode(
      [
        "From hanako@example.com Fri Dec  4 10:00:00 2026",
        "Delivered-To: first@example.com",
        "Delivered-To: second@example.com",
        "Subject: a long",
        "\tsubject",
        "Bad Name: ignored",
        "no colon line",
        "",
        "X-In-Body: not a header",
      ].join("\n"),
    ),
  );
  assert.equal(
    headers.get("delivered-to"),
    "first@example.com, second@example.com",
  );
  assert.deepEqual(headers.getAll("Delivered-To"), [
    "first@example.com",
    "second@example.com",
  ]);
  assert.equal(headers.get("SUBJECT"), "a long subject");
  assert.equal(headers.get("bad name"), null);
  assert.equal(headers.get("x-in-body"), null);
  assert.equal(headers.get("from"), null, "the mbox From line is not a header");
});

test("addressList splits on commas and spaces", () => {
  assert.deepEqual(
    addressList(` A@Example.com, <b@example.com>\n c@example.com`),
    ["a@example.com", "b@example.com", "c@example.com"],
  );
  assert.deepEqual(addressList(undefined), []);
});

// ---- How the mail arrived ---------------------------------------------------

test("envelopeRoute: direct, copy (ingest address or no envelope) or other", () => {
  assert.deepEqual(envelopeRoute("Support@Miranima-Studio.com", []), {
    mode: "direct",
    inbox: "support",
  });
  assert.deepEqual(envelopeRoute("contact+x@miranima-studio.com", [INGEST]), {
    mode: "direct",
    inbox: "contact",
  });
  assert.deepEqual(
    envelopeRoute("Inquiry-Copies+1@Ingest.Example.com", [INGEST]),
    {
      mode: "copy",
    },
  );
  assert.deepEqual(envelopeRoute(null, []), { mode: "copy" });
  assert.deepEqual(envelopeRoute(undefined, []), { mode: "copy" });
  assert.equal(envelopeRoute(INGEST, []), null);
  assert.equal(envelopeRoute("info@miranima-studio.com", [INGEST]), null);
  assert.equal(envelopeRoute("", [INGEST]), null);
});

test("originalInbox: delivery headers first, then the ingest address, then To and Cc", () => {
  // The newest Delivered-To (the ingest address) is on top and is passed over.
  assert.equal(
    originalInbox(
      headersOf([
        `Delivered-To: ${INGEST}`,
        "Delivered-To: contact@miranima-studio.com",
        "To: support@miranima-studio.com",
      ]),
      INGEST,
    ),
    "contact",
  );
  assert.equal(
    originalInbox(
      headersOf([
        "X-Original-To: Support+Shop@Miranima-Studio.com",
        "Delivered-To: contact@miranima-studio.com",
      ]),
      INGEST,
    ),
    "support",
  );
  // support@… and contact@… copies sent to two ingest addresses.
  assert.equal(
    originalInbox(
      headersOf(["To: undisclosed-recipients:;"]),
      "contact@ingest.example.com",
    ),
    "contact",
  );
  assert.equal(
    originalInbox(
      headersOf([
        "To: Someone <someone@example.com>",
        "Cc: NIARIM <contact@miranima-studio.com>",
      ]),
      INGEST,
    ),
    "contact",
  );
  // A subdomain is not the site's address.
  assert.equal(
    originalInbox(headersOf(["To: support@mail.miranima-studio.com"]), INGEST),
    null,
  );
  assert.equal(
    originalInbox(headersOf(["To: a@example.com"]), undefined),
    null,
  );
});

test("when both addresses are in To and nothing else tells, the first wins", () => {
  assert.equal(
    originalInbox(
      headersOf([
        "To: contact@miranima-studio.com, support@miranima-studio.com",
      ]),
      INGEST,
    ),
    "contact",
  );
});

// ---- Skip rules -------------------------------------------------------------

test("a copy is judged by its headers, not by the forwarding server's envelope", () => {
  const person = headersOf(BASE_HEADERS);
  for (const envelopeFrom of [
    "support@miranima-studio.com",
    "SRS0=abcd=xy=example.com=sender@miranima-studio.com",
    "",
    "<>",
    "postmaster@example.com",
  ]) {
    assert.equal(skipReason(person, { envelopeFrom, mode: "copy" }), null);
  }
  assert.equal(
    skipReason(person, { envelopeFrom: "", mode: "direct" }),
    "bounce",
  );
  const cases = [
    ["own-domain", ["From: NIARIM <support@miranima-studio.com>"]],
    ["bounce", ["From: MAILER-DAEMON@mail.example.com"]],
    ["own-service", ["X-Niarim-Origin: moderation-notice", ...BASE_HEADERS]],
    ["auto-submitted", ["Auto-Submitted: auto-replied", ...BASE_HEADERS]],
    ["bulk", ["List-Id: <news.example.com>", ...BASE_HEADERS]],
  ];
  for (const [reason, lines] of cases) {
    assert.equal(
      skipReason(headersOf(lines), {
        envelopeFrom: "support@miranima-studio.com",
        mode: "copy",
      }),
      reason,
    );
  }
});

// ---- mailToInquiry ------------------------------------------------------------

test("a receiver without an envelope (a mailbox reader) gets the payload", async () => {
  const raw = rawMail([
    "Delivered-To: contact@miranima-studio.com",
    "To: support@miranima-studio.com",
    ...BASE_HEADERS,
  ]);
  for (const source of [raw, new TextEncoder().encode(raw)]) {
    const result = await mailToInquiry(source, {
      envelopeTo: null,
      receivedAt: RECEIVED_AT,
    });
    assert.deepEqual(result, {
      payload: {
        source: "mail",
        toAddress: "contact",
        name: "Example Sender",
        email: "sender@example.com",
        subject: "Hello",
        message: "本文です。",
        attachments: [],
        receivedAt: RECEIVED_AT,
        messageId: "<base.1@mail.example.com>",
      },
    });
  }
});

test("the same mail gives the same dedup key directly and as a copy", async () => {
  const raw = rawMail(["To: support@miranima-studio.com", ...BASE_HEADERS]);
  const direct = await mailToInquiry(raw, {
    envelopeFrom: "sender@example.com",
    envelopeTo: "support@miranima-studio.com",
    receivedAt: RECEIVED_AT,
  });
  const copy = await mailToInquiry(
    `Delivered-To: support@miranima-studio.com\r\n${raw}`,
    {
      envelopeFrom: "support@miranima-studio.com",
      envelopeTo: INGEST,
      ingestAddresses: [INGEST],
      receivedAt: RECEIVED_AT,
    },
  );
  assert.deepEqual(copy, direct);
});

test("a copy never uses the forwarding server as the sender", async () => {
  const raw = rawMail(
    [
      "Delivered-To: support@miranima-studio.com",
      "Subject: no From header",
      "Content-Type: text/plain; charset=utf-8",
    ],
    ["text"],
  );
  assert.deepEqual(
    await mailToInquiry(raw, {
      envelopeFrom: "forwarder@example.com",
      envelopeTo: INGEST,
      ingestAddresses: [INGEST],
    }),
    { code: "invalid-sender" },
  );
  // Received directly, the envelope sender stands in for the missing header.
  const direct = await mailToInquiry(raw, {
    envelopeFrom: "sender@example.com",
    envelopeTo: "support@miranima-studio.com",
  });
  assert.equal(direct.payload.email, "sender@example.com");
});

test("another recipient is turned away before the mail is read", async () => {
  const unreadable = new ReadableStream({
    pull(controller) {
      controller.error(new Error("must not be read"));
    },
  });
  assert.deepEqual(
    await mailToInquiry(unreadable, {
      envelopeFrom: "sender@example.com",
      envelopeTo: "info@miranima-studio.com",
      ingestAddresses: [INGEST],
    }),
    { code: "skipped:other-recipient" },
  );
});

test("skip rules come before the original-recipient lookup", async () => {
  const bounce = rawMail([
    "From: Mail Delivery System <MAILER-DAEMON@mail.example.com>",
    "Subject: Undelivered Mail",
    'Content-Type: multipart/report; report-type=delivery-status; boundary="r"',
  ]);
  assert.deepEqual(
    await mailToInquiry(bounce, {
      envelopeTo: INGEST,
      ingestAddresses: [INGEST],
    }),
    { code: "skipped:bounce" },
  );
});

test("mailToInquiry does not throw on unreadable or broken input", async () => {
  assert.deepEqual(await mailToInquiry(undefined, { envelopeTo: null }), {
    code: "raw-unreadable:TypeError",
  });
  const broken = await mailToInquiry(
    rawMail(["Delivered-To: support@miranima-studio.com", "From: x"], ["?"]),
    { envelopeTo: null },
  );
  assert.deepEqual(broken, { code: "invalid-sender" });
});

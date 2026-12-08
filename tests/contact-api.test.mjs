import { afterEach, test, mock } from "node:test";
import assert from "node:assert/strict";
import { handleContact } from "../src/contact.js";

const origin = "https://example.invalid";
const env = {
  CONTACT_RATE_LIMITER: {
    getByName: () => ({
      isLimited: async () => false,
      reserve: async () => true,
    }),
  },
  SITE_ORIGIN: origin,
  RESEND_API_KEY: "test",
  CONTACT_FROM_EMAIL: "sender@example.invalid",
  CONTACT_TO_EMAIL: "recipient@example.invalid",
};
afterEach(() => mock.restoreAll());
function resendCalls(fetchMock) {
  return fetchMock.mock.calls.filter(
    (call) => String(call.arguments[0]) === "https://api.resend.com/emails",
  );
}

function formRequest(overrides = {}, extra) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    type: "bug",
    name: "Tester",
    email: "user@example.invalid",
    message: "Test message",
    agree: "true",
    ...overrides,
  }))
    form.set(key, value);
  extra?.(form);
  return new Request("https://example.invalid/api/contact", {
    method: "POST",
    headers: { Origin: origin },
    body: form,
  });
}

test("valid multipart sends the inquiry and a separate receipt email", async () => {
  const fetch = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test" }),
  );
  const response = await handleContact(
    formRequest({ name: "<Tester>", message: "<script>test</script>" }),
    env,
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, receiptEmailSent: true });
  const mails = resendCalls(fetch);
  assert.equal(mails.length, 2);
  const inquiry = JSON.parse(mails[0].arguments[1].body);
  const receipt = JSON.parse(mails[1].arguments[1].body);
  assert.equal(inquiry.reply_to, "user@example.invalid");
  assert.equal(inquiry.from, env.CONTACT_FROM_EMAIL);
  assert.ok(inquiry.html.includes("&lt;script&gt;"));
  // The backend's mailbox poller skips the copy of this mail that reaches
  // support@: the form already stored the inquiry.
  assert.deepEqual(inquiry.headers, { "X-Niarim-Origin": "contact-form" });
  assert.equal(receipt.to, "user@example.invalid");
  assert.equal(receipt.reply_to, env.CONTACT_TO_EMAIL);
  assert.equal(
    receipt.from,
    "MIRANIMA NIARIMサポート <sender@example.invalid>",
  );
  assert.equal(receipt.subject, "【NIARIM】お問い合わせを受け付けました");
  assert.match(receipt.text, /NIARIM公式サイトのお問い合わせフォーム/);
  assert.match(receipt.text, /MIRANIMA NIARIMサポート担当/);
  assert.match(receipt.html, /MIRANIMA NIARIMサポート担当/);
  assert.deepEqual(receipt.headers, { "X-Niarim-Origin": "contact-receipt" });
});

test("oversized actual body is rejected without trusting Content-Length", async () => {
  const fetch = mock.method(globalThis, "fetch", async () => {
    throw new Error("must not send");
  });
  for (const length of [null, "1"]) {
    // Model incoming HTTP bytes; Node's outgoing FormData encoder does not
    // support cancellation while its Blob iterator is still enqueuing.
    let chunk = 0;
    let cancelled = false;
    const stream = new ReadableStream({
      pull(controller) {
        if (chunk++ === 0)
          controller.enqueue(
            new TextEncoder().encode(
              '--boundary\r\nContent-Disposition: form-data; name="unused"\r\n\r\n',
            ),
          );
        else if (chunk < 30)
          controller.enqueue(new Uint8Array(1024 * 1024).fill(97));
        else controller.close();
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request("https://example.invalid/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data; boundary=boundary",
        Origin: origin,
      },
      body: stream,
      duplex: "half",
    });
    if (length !== null) request.headers.set("Content-Length", length);
    const result = await handleContact(request, env);
    assert.equal(result.status, 413);
    assert.equal((await result.json()).error, "payload_too_large");
    assert.equal(cancelled, true);
    assert.ok(
      chunk < 30,
      "must stop reading before the entire oversized body arrives",
    );
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("the custom domain can submit its own form without accepting cross-origin posts", async () => {
  const custom = "https://niarim.miranima-studio.com";
  const customEnv = { ...env, CONTACT_SITE_ORIGIN: custom };
  const fetch = mock.method(
    globalThis,
    "fetch",
    async () => new Response("{}"),
  );
  async function submit(source) {
    return handleContact(
      new Request(custom + "/api/contact", {
        method: "POST",
        headers: { Origin: source },
        body: await formRequest().formData(),
      }),
      customEnv,
    );
  }
  assert.equal((await submit(origin)).status, 403);
  assert.equal((await submit(custom)).status, 200);
  assert.equal(fetch.mock.callCount(), 2);
});

test("rate-limited requests are rejected before consuming the upload", async () => {
  const request = formRequest();
  const response = await handleContact(request, {
    ...env,
    CONTACT_RATE_LIMITER: {
      getByName: () => ({ isLimited: async () => true }),
    },
  });
  assert.equal(response.status, 429);
  assert.equal(request.bodyUsed, false);
});

test("honeypots and invalid input never send mail", async () => {
  const fetch = mock.method(globalThis, "fetch", async () => {
    throw new Error("must not send");
  });
  assert.equal(
    (await handleContact(formRequest({ company: "spam" }), env)).status,
    200,
  );
  for (const invalid of [
    { agree: "false" },
    { email: "bad\nemail" },
    { name: "a".repeat(101) },
    { message: "" },
  ]) {
    assert.equal((await handleContact(formRequest(invalid), env)).status, 400);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("attachment type and count limits are enforced", async () => {
  const fetch = mock.method(globalThis, "fetch", async () => {
    throw new Error("must not send");
  });
  for (const [type, count] of [
    ["text/html", 1],
    ["image/png", 4],
  ]) {
    const request = formRequest({}, (form) => {
      for (let i = 0; i < count; i++)
        form.append("attachments", new Blob(["test"], { type }), `file-${i}`);
    });
    assert.equal((await handleContact(request, env)).status, 400);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("malformed multipart returns a controlled input error", async () => {
  const request = new Request("https://example.invalid/api/contact", {
    method: "POST",
    headers: { "Content-Type": "multipart/form-data", Origin: origin },
    body: "broken",
  });
  assert.equal((await handleContact(request, env)).status, 400);
});

test("origin checks run before parsing or contacting the mail service", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test" }),
  );
  for (const [source, fetchSite] of [
    ["https://other.example.invalid", "same-origin"],
    ["null", "same-origin"],
    [null, "same-site"],
    [null, null],
  ]) {
    const request = formRequest();
    if (source === null) request.headers.delete("Origin");
    else request.headers.set("Origin", source);
    if (fetchSite) request.headers.set("Sec-Fetch-Site", fetchSite);
    assert.equal((await handleContact(request, env)).status, 403);
    assert.equal(request.bodyUsed, false);
  }
  const sameOrigin = formRequest();
  sameOrigin.headers.delete("Origin");
  sameOrigin.headers.set("Sec-Fetch-Site", "same-origin");
  assert.equal((await handleContact(sameOrigin, env)).status, 200);
  assert.equal(resendCalls(send).length, 2);
});

test("valid media types use numbered filenames with the verified extension", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test" }),
  );
  const examples = [
    [
      "image/png",
      "png",
      new Uint8Array([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48,
        0x44, 0x52,
      ]),
    ],
    ["image/jpeg", "jpg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0])],
    ["image/gif", "gif", "GIF89a"],
    ["image/webp", "webp", "RIFF\x00\x00\x00\x00WEBPVP8L"],
    ["video/mp4", "mp4", "\x00\x00\x00\x10ftypmp42\x00\x00\x00\x00"],
    ["video/quicktime", "mov", "\x00\x00\x00\x10ftypqt  \x00\x00\x00\x00"],
    [
      "video/webm",
      "webm",
      new Uint8Array([
        0x1a, 0x45, 0xdf, 0xa3, 0x87, 0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d,
      ]),
    ],
  ];
  for (const [type, extension, bytes] of examples) {
    const response = await handleContact(
      formRequest({}, (form) => {
        form.append(
          "attachments",
          new Blob([bytes], { type }),
          "元の&添付.data",
        );
      }),
      env,
    );
    assert.equal(response.status, 200, type);
    const payload = JSON.parse(resendCalls(send).at(-2).arguments[1].body);
    assert.equal(payload.attachments[0].filename, `attachment-1.${extension}`);
    assert.match(payload.text, /元の&添付\.data/);
    assert.match(payload.html, /元の&amp;添付\.data/);
  }
});

test("a supported MIME label cannot substitute for matching file contents", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test" }),
  );
  const response = await handleContact(
    formRequest({}, (form) => {
      form.append(
        "attachments",
        new Blob(["plain text"], { type: "image/png" }),
        "sample.png",
      );
    }),
    env,
  );
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: "validation_error",
    field: "attachments",
  });
  assert.equal(send.mock.callCount(), 0);
});

test("concurrent calls must reserve a slot before they can send mail", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test" }),
  );
  const clients = new Set();
  const rateLimited = {
    ...env,
    CONTACT_RATE_LIMITER: {
      getByName: (ip) => ({
        isLimited: async () => false, // All early checks pass in this test.
        async reserve() {
          if (clients.has(ip)) return false;
          clients.add(ip);
          return true;
        },
      }),
    },
  };
  const submit = (ip) => {
    const request = formRequest();
    request.headers.set("CF-Connecting-IP", ip);
    return handleContact(request, rateLimited);
  };
  const replies = await Promise.all(
    Array.from({ length: 10 }, () => submit("192.0.2.5")),
  );
  assert.equal(replies.filter((reply) => reply.status === 200).length, 1);
  assert.equal(replies.filter((reply) => reply.status === 429).length, 9);
  assert.equal((await submit("192.0.2.6")).status, 200);
  assert.equal(resendCalls(send).length, 4);
});

// ---- Inquiry ingest (POST /inquiries) -------------------------------------

const ingestEnv = {
  ...env,
  NIARIM_PUBLIC_API_BASE_URL: "https://api.example.invalid/",
  INQUIRY_INGEST_SECRET: "ingest-secret",
};

test("a successful send also ingests the inquiry with metadata only", async () => {
  const png = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48,
    0x44, 0x52,
  ]);
  const send = mock.method(globalThis, "fetch", async (url) =>
    String(url).includes("api.resend.com")
      ? Response.json({ id: "mail" })
      : Response.json({ id: "inq-1" }, { status: 201 }),
  );
  const response = await handleContact(
    formRequest({ type: "usage", name: "山田 花子" }, (form) => {
      form.append(
        "attachments",
        new Blob([png], { type: "image/png" }),
        "スクリーンショット2026-11-13 155517.png",
      );
    }),
    ingestEnv,
  );
  assert.equal(response.status, 200);
  assert.equal(send.mock.callCount(), 3);
  const ingest = send.mock.calls[1].arguments;
  assert.equal(ingest[0], "https://api.example.invalid/inquiries");
  assert.equal(ingest[1].method, "POST");
  assert.equal(ingest[1].headers["X-Inquiry-Secret"], "ingest-secret");
  const body = JSON.parse(ingest[1].body);
  assert.equal(body.name, "山田 花子");
  assert.equal(body.email, "user@example.invalid");
  assert.equal(body.kind, "usage");
  assert.equal(body.subject, "【NIARIM お問い合わせ】使い方について");
  assert.equal(body.message, "Test message");
  assert.equal(body.source, "form");
  assert.equal(body.toAddress, "support");
  assert.match(body.receivedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  assert.deepEqual(body.attachments, [
    {
      name: "スクリーンショット2026-11-13 155517.png",
      type: "image/png",
      size: png.length,
    },
  ]);
  assert.equal("content" in body.attachments[0], false);
  assert.doesNotMatch(ingest[1].body, /base64|iVBOR/);
  const receipt = JSON.parse(send.mock.calls[2].arguments[1].body);
  assert.equal(receipt.to, "user@example.invalid");
});

test("a failed ingest still returns success to the visitor", async () => {
  const send = mock.method(globalThis, "fetch", async (url) =>
    String(url).includes("api.resend.com")
      ? Response.json({ id: "mail" })
      : new Response("boom", { status: 500 }),
  );
  const response = await handleContact(formRequest(), ingestEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, receiptEmailSent: true });
  assert.equal(send.mock.callCount(), 3);
});

test("ingest is skipped when the backend or secret is not configured", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "mail" }),
  );
  const response = await handleContact(formRequest(), env);
  assert.equal(response.status, 200);
  // Two Resend calls: operator notification and user receipt. No backend URL.
  assert.equal(send.mock.callCount(), 2);
  const noSecret = await handleContact(formRequest(), {
    ...ingestEnv,
    INQUIRY_INGEST_SECRET: undefined,
  });
  assert.equal(noSecret.status, 200);
  assert.equal(send.mock.callCount(), 4);
});

test("a receipt email failure does not undo an accepted inquiry", async () => {
  const send = mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url).includes("api.resend.com")) {
      const payload = JSON.parse(options.body);
      if (payload.to === "user@example.invalid") {
        return new Response("receipt unavailable", { status: 503 });
      }
      return Response.json({ id: "inquiry-mail" });
    }
    return Response.json({ id: "inq-3" }, { status: 201 });
  });
  const response = await handleContact(formRequest({ lang: "en" }), ingestEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    receiptEmailSent: false,
  });
  assert.equal(send.mock.callCount(), 3);
});

test("only user receipt emails use the localized MIRANIMA support sender", async () => {
  const send = mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "mail" }),
  );
  const cases = [
    {
      lang: "ja",
      senderName: "MIRANIMA NIARIMサポート",
      signature: "MIRANIMA NIARIMサポート担当",
    },
    {
      lang: "en",
      senderName: "MIRANIMA NIARIM Support",
      signature: "MIRANIMA NIARIM Support Team",
    },
    {
      lang: "zh-Hans",
      senderName: "MIRANIMA NIARIM 客服",
      signature: "MIRANIMA NIARIM 客服团队",
    },
    {
      lang: "zh-Hant",
      senderName: "MIRANIMA NIARIM 客服",
      signature: "MIRANIMA NIARIM 客服團隊",
    },
    {
      lang: "ko",
      senderName: "MIRANIMA NIARIM 고객지원",
      signature: "MIRANIMA NIARIM 고객지원팀",
    },
    {
      lang: "fr",
      senderName: "Assistance MIRANIMA NIARIM",
      signature: "Équipe d’assistance MIRANIMA NIARIM",
    },
    {
      lang: "es",
      senderName: "Soporte de MIRANIMA NIARIM",
      signature: "Equipo de soporte de MIRANIMA NIARIM",
    },
  ];
  for (const { lang, senderName, signature } of cases) {
    const response = await handleContact(formRequest({ lang }), env);
    assert.equal(response.status, 200, lang);
    const mails = resendCalls(send);
    const inquiry = JSON.parse(mails.at(-2).arguments[1].body);
    const receipt = JSON.parse(mails.at(-1).arguments[1].body);
    assert.equal(
      inquiry.from,
      env.CONTACT_FROM_EMAIL,
      `${lang} operator notification`,
    );
    assert.equal(
      receipt.from,
      `${senderName} <sender@example.invalid>`,
      `${lang} user receipt`,
    );
    assert.ok(receipt.text.includes(signature), `${lang} text signature`);
    assert.ok(receipt.html.includes(signature), `${lang} HTML signature`);
  }
});

test("toAddress follows CONTACT_TO_EMAIL", async () => {
  const send = mock.method(globalThis, "fetch", async (url) =>
    String(url).includes("api.resend.com")
      ? Response.json({ id: "mail" })
      : Response.json({ id: "inq-2" }, { status: 201 }),
  );
  const response = await handleContact(formRequest(), {
    ...ingestEnv,
    CONTACT_TO_EMAIL: "contact@miranima-studio.com",
  });
  assert.equal(response.status, 200);
  const ingest = send.mock.calls[1].arguments;
  assert.equal(JSON.parse(ingest[1].body).toAddress, "contact");
});




test("provider error response bodies are not written to Worker logs", async () => {
  const logged = [];
  mock.method(console, "error", (...args) => logged.push(args));
  mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        "private@example.invalid Authorization: Bearer secret-value",
        { status: 503 },
      ),
  );
  const response = await handleContact(formRequest(), env);
  assert.equal(response.status, 502);
  assert.deepEqual(logged, [["contact.resend_send_failed", 503]]);
  assert.doesNotMatch(
    JSON.stringify(logged),
    /private@example|secret-value|Authorization/,
  );
});

test("inquiry ingest response bodies are not written to Worker logs", async () => {
  const logged = [];
  mock.method(console, "error", (...args) => logged.push(args));
  mock.method(globalThis, "fetch", async (url) => {
    if (String(url).includes("api.resend.com"))
      return Response.json({ id: "mail" });
    return new Response("private@example.invalid secret-value", {
      status: 500,
    });
  });
  const response = await handleContact(formRequest(), ingestEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(logged, [["contact.inquiry_ingest_failed", 500]]);
  assert.doesNotMatch(JSON.stringify(logged), /private@example|secret-value/);
});

test("inquiry ingest exception messages are not written to Worker logs", async () => {
  const logged = [];
  mock.method(console, "error", (...args) => logged.push(args));
  mock.method(globalThis, "fetch", async (url) => {
    if (String(url).includes("api.resend.com"))
      return Response.json({ id: "mail" });
    throw new Error("private@example.invalid secret-value");
  });
  const response = await handleContact(formRequest(), ingestEnv);
  assert.equal(response.status, 200);
  assert.deepEqual(logged, [["contact.inquiry_ingest_failed"]]);
  assert.doesNotMatch(JSON.stringify(logged), /private@example|secret-value/);
});

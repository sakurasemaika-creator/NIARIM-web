/**
 * /api/contact ハンドラー
 *
 * お問い合わせフォームの送信を受け取り、バリデーション・スパム対策・
 * レート制限を行ったうえで、Resend経由でメールを送信する。送信が成功
 * したら、同じ内容をバックエンドの POST /inquiries へも送り、管理画面
 * の一覧に残す（取り込みに失敗しても、ユーザーへの送信成功の表示は
 * 変えない。失敗はログに残すだけ）。
 *
 * メール送信サービスについて（README.mdにも記載）:
 *   - サービス名: Resend
 *   - 無料枠: 3,000通/月、100通/日
 *   - Cloudflare Workers/Pages からのメール送信チュートリアルが公式に提供されている
 *   - RESEND_API_KEY は `wrangler secret put RESEND_API_KEY` で設定し、コードに直接記載しない
 */
import { backendBaseUrl, jsonResponse } from "./utils.js";

const NAME_MAX_LENGTH = 100;
const MESSAGE_MAX_LENGTH = 1000;
const EMAIL_MAX_LENGTH = 254;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAX_ATTACHMENTS = 3;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 画像1枚あたり5MB
const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 動画1本あたり15MB
// Resend(メール送信サービス)は1通あたりの合計サイズに上限があり、
// 添付はメール送信時にbase64化されて約1.33倍に膨らむため、合計サイズにも
// 別途上限を設ける（動画を1本含めても収まるよう、画像上限×3より大きい値にする）。
const MAX_TOTAL_ATTACHMENT_BYTES = 20 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Map([
  ["image/png", [MAX_IMAGE_BYTES, "png"]],
  ["image/jpeg", [MAX_IMAGE_BYTES, "jpg"]],
  ["image/webp", [MAX_IMAGE_BYTES, "webp"]],
  ["image/gif", [MAX_IMAGE_BYTES, "gif"]],
  ["video/mp4", [MAX_VIDEO_BYTES, "mp4"]],
  ["video/quicktime", [MAX_VIDEO_BYTES, "mov"]],
  ["video/webm", [MAX_VIDEO_BYTES, "webm"]],
]);
// 本文(テキスト)のサイズ上限＋添付合計の上限を踏まえたリクエスト全体の上限。
// multipartのオーバーヘッド分の余裕も持たせる。
const MAX_BODY_BYTES = MAX_TOTAL_ATTACHMENT_BYTES + 256 * 1024;

const INQUIRY_TYPES = new Set(["bug", "request", "usage", "account", "other"]);
const INQUIRY_TYPE_LABELS = {
  bug: "不具合報告",
  request: "機能要望",
  usage: "使い方について",
  account: "アカウントについて",
  other: "その他",
};

const CONTACT_RECEIPT_COPY = {
  ja: {
    senderName: "MIRANIMA NIARIMサポート",
    signature: "MIRANIMA NIARIMサポート担当",
    subject: "【NIARIM】お問い合わせを受け付けました",
    greeting: (name) => `${name} 様`,
    received:
      "NIARIM公式サイトのお問い合わせフォームからのメッセージを受け付けました。",
    nextSteps:
      "内容を確認し、返信が必要な場合は担当者から改めてご連絡いたします。",
    ignore: "このメールに心当たりがない場合は、返信せずに破棄してください。",
  },
  en: {
    senderName: "MIRANIMA NIARIM Support",
    signature: "MIRANIMA NIARIM Support Team",
    subject: "【NIARIM】We received your inquiry",
    greeting: (name) => `Hello ${name},`,
    received:
      "We have received your message through the NIARIM website contact form.",
    nextSteps:
      "We will review your message and contact you if a reply is needed.",
    ignore:
      "If you did not send this inquiry, you can safely ignore this email.",
  },
  "zh-Hans": {
    senderName: "MIRANIMA NIARIM 客服",
    signature: "MIRANIMA NIARIM 客服团队",
    subject: "【NIARIM】已收到您的咨询",
    greeting: (name) => `您好，${name}：`,
    received: "我们已收到您通过 NIARIM 官方网站咨询表单发送的消息。",
    nextSteps: "我们会确认内容，并在需要回复时由工作人员与您联系。",
    ignore: "如果这不是您发送的咨询，请忽略此邮件。",
  },
  "zh-Hant": {
    senderName: "MIRANIMA NIARIM 客服",
    signature: "MIRANIMA NIARIM 客服團隊",
    subject: "【NIARIM】已收到您的諮詢",
    greeting: (name) => `您好，${name}：`,
    received: "我們已收到您透過 NIARIM 官方網站聯絡表單傳送的訊息。",
    nextSteps: "我們會確認內容，並在需要回覆時由工作人員與您聯絡。",
    ignore: "如果這不是您送出的諮詢，請忽略此郵件。",
  },
  ko: {
    senderName: "MIRANIMA NIARIM 고객지원",
    signature: "MIRANIMA NIARIM 고객지원팀",
    subject: "【NIARIM】문의가 접수되었습니다",
    greeting: (name) => `${name}님, 안녕하세요.`,
    received:
      "NIARIM 공식 웹사이트 문의 양식으로 보내 주신 메시지를 접수했습니다.",
    nextSteps:
      "내용을 확인한 후 답변이 필요한 경우 담당자가 다시 연락드리겠습니다.",
    ignore: "직접 보낸 문의가 아니라면 이 메일을 무시하셔도 됩니다.",
  },
  fr: {
    senderName: "Assistance MIRANIMA NIARIM",
    signature: "Équipe d’assistance MIRANIMA NIARIM",
    subject: "【NIARIM】Nous avons reçu votre message",
    greeting: (name) => `Bonjour ${name},`,
    received:
      "Nous avons bien reçu votre message envoyé depuis le formulaire de contact du site NIARIM.",
    nextSteps:
      "Nous examinerons votre message et vous contacterons si une réponse est nécessaire.",
    ignore:
      "Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet e-mail.",
  },
  es: {
    senderName: "Soporte de MIRANIMA NIARIM",
    signature: "Equipo de soporte de MIRANIMA NIARIM",
    subject: "【NIARIM】Hemos recibido tu consulta",
    greeting: (name) => `Hola ${name},`,
    received:
      "Hemos recibido tu mensaje enviado desde el formulario de contacto del sitio web de NIARIM.",
    nextSteps:
      "Revisaremos tu mensaje y nos pondremos en contacto contigo si es necesario responder.",
    ignore: "Si no has enviado esta consulta, puedes ignorar este correo.",
  },
};

const CONTACT_RECEIPT_LOCALES = new Set(Object.keys(CONTACT_RECEIPT_COPY));

function resolveContactReceiptLocale(value) {
  return typeof value === "string" && CONTACT_RECEIPT_LOCALES.has(value)
    ? value
    : "ja";
}

export async function handleContact(request, env) {
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "method_not_allowed" });
  }
  const expectedOrigin = new URL(request.url).origin;
  const acceptedOrigins = [env.SITE_ORIGIN, env.CONTACT_SITE_ORIGIN]
    .filter(Boolean)
    .map((value) => new URL(value).origin);
  const origin = request.headers.get("Origin");
  if (
    (acceptedOrigins.length > 0 && !acceptedOrigins.includes(expectedOrigin)) ||
    (origin === null
      ? request.headers.get("Sec-Fetch-Site") !== "same-origin"
      : origin !== expectedOrigin)
  ) {
    return jsonResponse(403, { error: "forbidden_origin" });
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return jsonResponse(415, { error: "unsupported_media_type" });
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength && contentLength > MAX_BODY_BYTES) {
    return jsonResponse(413, { error: "payload_too_large" });
  }

  const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
  const limiter = env.CONTACT_RATE_LIMITER?.getByName(clientIp);
  if (!limiter) return jsonResponse(503, { error: "internal_error" });
  if (await limiter.isLimited()) {
    return jsonResponse(429, { error: "rate_limited" });
  }

  let form;
  try {
    form = await readLimitedFormData(request);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return jsonResponse(413, { error: "payload_too_large" });
    }
    return jsonResponse(400, { error: "invalid_body" });
  }

  const body = {
    type: form.get("type"),
    name: form.get("name"),
    email: form.get("email"),
    message: form.get("message"),
    agree: form.get("agree") === "true",
    company: form.get("company"),
  };

  // honeypot: ボットは通常この隠しフィールドまで埋めてしまうため、
  // 値が入っていた場合はユーザーには成功したように見せかけ、実際の送信は行わない。
  if (typeof body.company === "string" && body.company.trim().length > 0) {
    return jsonResponse(200, { ok: true, receiptEmailSent: true });
  }

  const validation = validateInput(body);
  if (!validation.ok) {
    return jsonResponse(400, {
      error: "validation_error",
      field: validation.field,
    });
  }
  const data = {
    ...validation.data,
    receiptLocale: resolveContactReceiptLocale(form.get("lang")),
  };

  const attachmentFiles = form
    .getAll("attachments")
    .filter(
      (entry) =>
        typeof entry === "object" &&
        typeof entry.arrayBuffer === "function" &&
        entry.size > 0,
    );
  if (attachmentFiles.length > MAX_ATTACHMENTS) {
    return jsonResponse(400, {
      error: "validation_error",
      field: "attachments",
    });
  }
  let totalAttachmentBytes = 0;
  for (const file of attachmentFiles) {
    const [maxBytes] = ALLOWED_ATTACHMENT_TYPES.get(file.type) || [];
    if (!maxBytes || file.size > maxBytes) {
      return jsonResponse(400, {
        error: "validation_error",
        field: "attachments",
      });
    }
    totalAttachmentBytes += file.size;
  }
  if (totalAttachmentBytes > MAX_TOTAL_ATTACHMENT_BYTES) {
    return jsonResponse(400, {
      error: "validation_error",
      field: "attachments",
    });
  }

  const attachments = [];
  const attachmentNames = [];
  // 取り込み（POST /inquiries）へ送る添付の情報。ファイル本体は送らず、
  // 名前・種類・サイズだけ送る。
  const attachmentMeta = [];
  try {
    for (const [index, file] of attachmentFiles.entries()) {
      const buffer = await file.arrayBuffer();
      if (!matchesAttachmentType(new Uint8Array(buffer), file.type)) {
        return jsonResponse(400, {
          error: "validation_error",
          field: "attachments",
        });
      }
      const [, extension] = ALLOWED_ATTACHMENT_TYPES.get(file.type);
      const filename = `attachment-${index + 1}.${extension}`;
      const originalName = sanitizeFilename(file.name);
      attachmentNames.push({ filename, originalName });
      attachmentMeta.push({
        name: originalName,
        type: file.type,
        size: file.size,
      });
      attachments.push({
        filename,
        content: arrayBufferToBase64(buffer),
      });
    }
  } catch (err) {
    console.error("Failed to read attachments", err);
    return jsonResponse(400, { error: "invalid_body" });
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    // 秘密情報・宛先未設定時はユーザーには汎用エラーのみ返し、詳細はログにのみ記録する。
    console.error(
      "Contact API misconfigured: missing RESEND_API_KEY / CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL",
    );
    return jsonResponse(500, { error: "internal_error" });
  }

  // Reserve before calling the mail provider. Simultaneous requests may all
  // pass the early check, but only one can reserve a slot for the same IP.
  if (!(await limiter.reserve())) {
    return jsonResponse(429, { error: "rate_limited" });
  }
  const sent = await sendViaResend(env, data, attachments, attachmentNames);
  if (!sent.ok) {
    console.error("Resend send failed", sent.status, sent.detail);
    return jsonResponse(502, { error: "mail_send_failed" });
  }

  // 運営宛てのメールは届いた。管理画面への取り込みと受付確認メールは
  // 並行して行い、受付確認メールだけ失敗しても問い合わせ自体は受付済みにする。
  const typeLabel = INQUIRY_TYPE_LABELS[data.type] || data.type;
  const [, receipt] = await Promise.all([
    ingestInquiry(env, data, attachmentMeta, typeLabel),
    sendReceiptViaResend(env, data),
  ]);
  if (!receipt.ok) {
    // 名前・メールアドレス・本文などの個人情報はログに出さない。
    console.error("Contact receipt email failed", receipt.status);
  }

  return jsonResponse(200, { ok: true, receiptEmailSent: receipt.ok });
}

class PayloadTooLargeError extends Error {}

// Content-Lengthが無い・偽装されているリクエストも、実際に読んだバイト数で
// 制限する。未使用フィールドやmultipartのオーバーヘッドも上限に含める。
async function readLimitedFormData(request) {
  if (!request.body) throw new TypeError("Empty body");
  const reader = request.body.getReader();
  let bytes = 0;
  let tooLarge = false;
  const bounded = new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        bytes += value.byteLength;
        if (bytes > MAX_BODY_BYTES) {
          tooLarge = true;
          controller.error(new PayloadTooLargeError());
          await reader.cancel();
          return;
        }
        controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
  try {
    return await new Response(bounded, {
      headers: { "Content-Type": request.headers.get("Content-Type") },
    }).formData();
  } catch (error) {
    if (tooLarge) throw new PayloadTooLargeError();
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function validateInput(body) {
  const type = typeof body.type === "string" ? body.type.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const agree = body.agree === true;

  if (!INQUIRY_TYPES.has(type)) return { ok: false, field: "type" };
  if (!name || name.length > NAME_MAX_LENGTH)
    return { ok: false, field: "name" };
  if (!email || email.length > EMAIL_MAX_LENGTH || !EMAIL_RE.test(email)) {
    return { ok: false, field: "email" };
  }
  if (!message || message.length > MESSAGE_MAX_LENGTH) {
    return { ok: false, field: "message" };
  }
  if (!agree) return { ok: false, field: "agree" };

  // メールヘッダ・本文への改行注入対策（ヘッダインジェクション対策）
  if (/[\r\n]/.test(name) || /[\r\n]/.test(email) || /[\r\n]/.test(type)) {
    return { ok: false, field: "invalid_characters" };
  }

  return { ok: true, data: { type, name, email, message, agree } };
}

// パス区切り(../ 等)がメール本文へそのまま渡らないよう、パス部分を
// 取り除く（日本語ファイル名やスペースはそのまま許可する）。
function sanitizeFilename(name) {
  if (typeof name !== "string") return "";
  const base = name.split(/[\\/]/).pop() || "";
  return base
    .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "")
    .trim()
    .slice(-100);
}

function matchesAttachmentType(bytes, type) {
  const ascii = (start, end) =>
    String.fromCharCode(...bytes.subarray(start, end));
  const hasPrefix = (signature) =>
    signature.every((byte, index) => bytes[index] === byte);
  switch (type) {
    case "image/png":
      return (
        hasPrefix([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) &&
        ascii(12, 16) === "IHDR"
      );
    case "image/jpeg":
      return hasPrefix([0xff, 0xd8, 0xff]);
    case "image/gif":
      return /^GIF8[79]a$/.test(ascii(0, 6));
    case "image/webp":
      return ascii(0, 4) === "RIFF" && /^WEBPVP8[ LX]$/.test(ascii(8, 16));
    case "video/webm":
      return (
        hasPrefix([0x1a, 0x45, 0xdf, 0xa3]) &&
        ascii(4, 64).includes("\x42\x82\x84webm")
      );
    case "video/mp4":
    case "video/quicktime": {
      if (bytes.length < 16 || ascii(4, 8) !== "ftyp") return false;
      const length = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0);
      if (length < 16 || length > bytes.length || length % 4 !== 0)
        return false;
      const brand = ascii(8, 12);
      if (type === "video/quicktime") return brand === "qt  ";
      return /^(isom|iso[2-9]|mp4[12]|avc1|dash|M4V |MSNV|cmfc|cmfs)$/.test(
        brand,
      );
    }
    default:
      return false;
  }
}

// Workers環境にはNode.jsのBufferがないため、ArrayBufferを手動でbase64化する。
// spread演算子で大きな配列を一度に展開するとスタックオーバーフローの
// 危険があるため、chunk単位でString.fromCharCodeへ渡す。
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const CHUNK_SIZE = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(i, i + CHUNK_SIZE),
    );
  }
  return btoa(binary);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// 問い合わせの取り込み先（バックエンドの POST /inquiries）。管理画面の
// 一覧と同じ NIARIM_PUBLIC_API_BASE_URL を使い、Worker から直接呼ぶ
// （community-feed.js と同じ形、backendBaseUrl は utils.js）。
// INQUIRY_INGEST_SECRET は `wrangler secret put INQUIRY_INGEST_SECRET` で
// 設定する（本ファイルや wrangler.jsonc には書かない）。未設定のときは
// 取り込みだけ行わず、メール送信の成功は変えない（Worker のログに残す）。

// フォームに宛先の選択肢はなく、送信先は CONTACT_TO_EMAIL 1か所で決まる
// （contact ページに並ぶ contact@miranima-studio.com は mailto の直送
// リンク）。取り込みの toAddress は、その送信先から決める。
function resolveInquiryToAddress(env) {
  const to =
    typeof env.CONTACT_TO_EMAIL === "string"
      ? env.CONTACT_TO_EMAIL.trim().toLowerCase()
      : "";
  return to === "contact@miranima-studio.com" ? "contact" : "support";
}

async function ingestInquiry(env, data, attachmentMeta, typeLabel) {
  const base = backendBaseUrl(env);
  const secret = env.INQUIRY_INGEST_SECRET;
  if (!base || typeof secret !== "string" || !secret) {
    console.error(
      "Inquiry ingest is not configured: set NIARIM_PUBLIC_API_BASE_URL and INQUIRY_INGEST_SECRET",
    );
    return;
  }
  try {
    const response = await fetch(new URL("inquiries", base).href, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Inquiry-Secret": secret,
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        kind: data.type,
        subject: `【NIARIM お問い合わせ】${typeLabel}`,
        message: data.message,
        attachments: attachmentMeta,
        source: "form",
        toAddress: resolveInquiryToAddress(env),
        receivedAt: new Date().toISOString(),
      }),
      // Workers では redirect: "error" が無効で fetch 自体が TypeError を
      // 投げるため、community-feed.js と同じく manual にする。
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Inquiry ingest failed", response.status, detail);
    }
  } catch (error) {
    console.error("Inquiry ingest failed", String(error));
  }
}

function getContactReceiptCopy(data) {
  return (
    CONTACT_RECEIPT_COPY[data.receiptLocale] || CONTACT_RECEIPT_COPY.ja
  );
}

// Keep the configured sending mailbox while displaying a clear, localized
// support identity in both operator notifications and user receipt emails.
function formatContactSender(configuredFrom, displayName) {
  const configured = String(configuredFrom || "").trim();
  const bracketedMailbox = configured.match(/<([^<>]+)>$/);
  const mailbox = bracketedMailbox ? bracketedMailbox[1].trim() : configured;
  return `${displayName} <${mailbox}>`;
}

async function sendReceiptViaResend(env, data) {
  const copy = getContactReceiptCopy(data);
  const greeting = copy.greeting(data.name);
  const textBody = [
    greeting,
    "",
    copy.received,
    copy.nextSteps,
    "",
    copy.ignore,
    "",
    copy.signature,
  ].join("\n");
  const htmlBody = [
    `<p>${escapeHtml(greeting)}</p>`,
    `<p>${escapeHtml(copy.received)}</p>`,
    `<p>${escapeHtml(copy.nextSteps)}</p>`,
    `<p>${escapeHtml(copy.ignore)}</p>`,
    `<p>${escapeHtml(copy.signature)}</p>`,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8_000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: formatContactSender(env.CONTACT_FROM_EMAIL, copy.senderName),
        to: data.email,
        reply_to: env.CONTACT_TO_EMAIL,
        subject: copy.subject,
        // 受付確認メール自体が控えのメールボックスから再取り込みされないようにする。
        headers: { "X-Niarim-Origin": "contact-receipt" },
        text: textBody,
        html: htmlBody,
      }),
    });
    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

async function sendViaResend(env, data, attachments, attachmentNames) {
  const copy = getContactReceiptCopy(data);
  const typeLabel = INQUIRY_TYPE_LABELS[data.type] || data.type;
  const originals = attachmentNames.map(({ filename, originalName }) =>
    originalName ? `${filename}: ${originalName}` : filename,
  );
  const textBody = [
    `お問い合わせ種別: ${typeLabel}`,
    `お名前: ${data.name}`,
    `メールアドレス: ${data.email}`,
    "",
    "お問い合わせ内容:",
    data.message,
    ...(originals.length ? ["", "添付ファイルの元の名前:", ...originals] : []),
  ].join("\n");

  const htmlBody = `
    <p><strong>お問い合わせ種別:</strong> ${escapeHtml(typeLabel)}</p>
    <p><strong>お名前:</strong> ${escapeHtml(data.name)}</p>
    <p><strong>メールアドレス:</strong> ${escapeHtml(data.email)}</p>
    <p><strong>お問い合わせ内容:</strong></p>
    <p>${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>
    ${originals.length ? `<p>添付ファイルの元の名前:<br>${originals.map(escapeHtml).join("<br>")}</p>` : ""}
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: formatContactSender(env.CONTACT_FROM_EMAIL, copy.senderName),
        to: env.CONTACT_TO_EMAIL,
        // ユーザー入力のメールアドレスをreply-toに設定し、そのまま返信できるようにする。
        // fromには使用しない（メールインジェクション・なりすまし対策）。
        reply_to: data.email,
        subject: `【NIARIM お問い合わせ】${typeLabel}`,
        // support@ に届いたこのメールの控えを、バックエンドのメールの取り込み
        // （控えのメールボックスを読む定期実行）がもう一度取り込まないための印。
        // 内容は送れた後に取り込み済み。
        headers: { "X-Niarim-Origin": "contact-form" },
        text: textBody,
        html: htmlBody,
        attachments:
          attachments && attachments.length ? attachments : undefined,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { ok: false, status: res.status, detail };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, status: 0, detail: String(err) };
  }
}

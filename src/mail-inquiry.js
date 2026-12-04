/**
 * メール1通から、お問い合わせの写し（バックエンドの `POST /inquiries` に
 * 送る形）を作る。受け取り方には依らない：Email Worker（src/mail-intake.js）
 * も、ほかの受け口（メールボックスを読む処理など）も同じ関数を呼べる。
 * 環境変数・ネットワーク・転送には触れない。
 *
 * 宛先（管理画面のタブ）の決め方は2通り。
 * - 直接：封筒の宛先（RCPT TO）が自分のドメインの support@・contact@
 *   のとき。封筒の宛先で決める。
 * - 写し：メールサーバーが support@・contact@ に届いたメールの写しを
 *   取り込み用のアドレスへ転送したとき（封筒の宛先が `ingestAddresses`
 *   の1つ）と、封筒の無い受け口（`envelopeTo: null`）。元の宛先を
 *   ヘッダーから探す：X-Original-To、Delivered-To（上の行から）、
 *   取り込み用のアドレスのローカル部（support@… と contact@… を分けて
 *   転送したとき）、To、Cc の順。封筒の送り主は転送したサーバーの
 *   アドレスなので使わない。
 *
 * 取り込まないメール（サービス自身が送るメール、自分のドメインからの
 * メール、自動の返信・エラーの知らせ・一斉配信、ほかのアドレス宛て）は
 * 理由の符号だけを返す。
 */

// 解析器は使うときだけ読み込む（ページの表示のたびに Worker が起動する
// とき、解析器の大きな表を作らない）。
const loadPostalMime = () => import("postal-mime");

export const OWN_DOMAIN = "miranima-studio.com";

/** 取り込むアドレス（ローカル部）と管理画面のタブ。 */
const INBOXES = new Set(["support", "contact"]);

/**
 * 解析するのはメールの先頭のこの大きさまで。無料プランの CPU 時間
 * （1回10ms）にできるだけ収めるため（解析の時間はほぼ大きさに比例する）。
 * 本文はふつうこの中に入る。超えた分（大きな添付など）は
 * 読まず、写しに「一部だけ」の印（`truncated`）を付ける。全文は
 * メールボックスにある。
 */
export const MAIL_PARSE_MAX_BYTES = 64 * 1024;

// バックエンドの POST /inquiries の上限（backend/src/api/routes/inquiries.ts）。
const NAME_MAX_LENGTH = 200;
const EMAIL_MAX_LENGTH = 254;
const SUBJECT_MAX_LENGTH = 500;
export const MESSAGE_MAX_LENGTH = 10_000;
const MAX_ATTACHMENTS = 10;
const ATTACHMENT_NAME_MAX_LENGTH = 255;
const ATTACHMENT_TYPE_MAX_LENGTH = 128;
const MESSAGE_ID_MAX_LENGTH = 998;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 本文を上限で切ったときに末尾へ付ける印。 */
export const TRUNCATION_MARK =
  "\n\n［本文が長いため、ここまでを保存しました。続きはメールボックスで確認してください。］";

const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b-\u001f\u007f]/g;
const LINE_CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g;
// ファイル名では向きを変える制御文字も取り除く（contact.js と同じ）。
const FILENAME_UNSAFE = /[\u0000-\u001f\u007f‪-‮⁦-⁩]/g;
// ヘッダー名（RFC 5322：空白とコロンを除く印字できる文字）。
const HEADER_NAME = /^[!-9;-~]+$/;

/** アドレスを比べる形にする（前後の空白と山括弧を外し、小文字にする）。 */
export function normalizeAddress(value) {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .replace(/^<(.*)>$/, "$1")
    .trim()
    .toLowerCase();
}

/**
 * 自分のドメインの support・contact ならそのタブ、ほかは null。
 * `support+tag@` のようなサブアドレスも元のアドレスとして扱う。
 */
export function mailInbox(address) {
  const normalized = normalizeAddress(address);
  const at = normalized.lastIndexOf("@");
  if (at <= 0 || normalized.slice(at + 1) !== OWN_DOMAIN) return null;
  const local = normalized.slice(0, at).split("+")[0];
  return INBOXES.has(local) ? local : null;
}

/** `a@x, b@y` や改行・空白で区切った一覧を、比べる形の配列にする。 */
export function addressList(value) {
  if (typeof value !== "string") return [];
  return value
    .split(/[\s,;]+/)
    .map(normalizeAddress)
    .filter(Boolean);
}

function withoutSubaddress(address) {
  const at = address.lastIndexOf("@");
  if (at <= 0) return address;
  return address.slice(0, at).split("+")[0] + address.slice(at);
}

function domainOf(address) {
  const at = address.lastIndexOf("@");
  return at < 0 ? "" : address.slice(at + 1).toLowerCase();
}

function localPartOf(address) {
  const at = address.lastIndexOf("@");
  return (at < 0 ? address : address.slice(0, at)).toLowerCase();
}

function isOwnDomain(address) {
  const domain = domainOf(address);
  return domain === OWN_DOMAIN || domain.endsWith("." + OWN_DOMAIN);
}

// ヘッダーの中のアドレスらしい部分を、書かれた順にすべて拾う（表示名の
// 中の文字列も拾うが、判定と宛先の候補に使うだけなので構わない）。
function headerAddresses(value) {
  if (typeof value !== "string") return [];
  return value.match(/[^\s<>(),;:"[\]]+@[^\s<>(),;:"[\]]+/g) ?? [];
}

function firstToken(value) {
  return typeof value === "string"
    ? value.split(";")[0].trim().toLowerCase()
    : "";
}

/**
 * メールの先頭のヘッダー（最初の空行まで）。`get` は `Headers` と同じく、
 * 同じ名前の行が複数あれば上から順に ", " でつなぐ。行の折り返しは
 * 戻す。符号化された語（=?UTF-8?…?=）は戻さない（宛先と判定に使うだけ）。
 */
export class MailHeaders {
  constructor(entries = []) {
    this.values = new Map();
    for (const [name, value] of entries) {
      const key = name.toLowerCase();
      if (!this.values.has(key)) this.values.set(key, []);
      this.values.get(key).push(value);
    }
  }

  get(name) {
    const values = this.values.get(String(name).toLowerCase());
    return values ? values.join(", ") : null;
  }

  getAll(name) {
    return [...(this.values.get(String(name).toLowerCase()) ?? [])];
  }
}

/** 生のメール（バイト列）の先頭のヘッダーを読む。 */
export function headerBlock(bytes) {
  const text = new TextDecoder().decode(bytes);
  const end = text.search(/\r?\n\r?\n/);
  const head = end < 0 ? text : text.slice(0, end);
  const entries = [];
  for (const line of head.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const name = line.slice(0, colon).trim();
    // mbox の「From 送り主 日時」の行のような、ヘッダーでない行は飛ばす。
    if (!HEADER_NAME.test(name)) continue;
    entries.push([name, line.slice(colon + 1).trim()]);
  }
  return new MailHeaders(entries);
}

/**
 * 封筒の宛先から受け取り方を決める。
 * - `{ mode: "direct", inbox }`：support@・contact@ に直接届いた。
 * - `{ mode: "copy" }`：取り込み用のアドレスに届いた写しか、封筒が無い。
 * - `null`：ほかのアドレス宛て（取り込まない）。
 */
export function envelopeRoute(envelopeTo, ingestAddresses = []) {
  if (envelopeTo === null || envelopeTo === undefined) return { mode: "copy" };
  const inbox = mailInbox(envelopeTo);
  if (inbox) return { mode: "direct", inbox };
  const address = withoutSubaddress(normalizeAddress(envelopeTo));
  if (!address) return null;
  const ingest = ingestAddresses.map((value) =>
    withoutSubaddress(normalizeAddress(value)),
  );
  return ingest.includes(address) ? { mode: "copy" } : null;
}

/**
 * 写しの元の宛先（support・contact）をヘッダーから探す。見つからなければ
 * null。`ingestAddress` は写しを受け取ったアドレス（support@… と
 * contact@… を分けて転送したときの手がかり）。
 */
export function originalInbox(headers, ingestAddress) {
  const fromHeaders = (...names) => {
    for (const name of names) {
      for (const address of headerAddresses(headers.get(name))) {
        const inbox = mailInbox(address);
        if (inbox) return inbox;
      }
    }
    return null;
  };
  const delivered = fromHeaders("x-original-to", "delivered-to");
  if (delivered) return delivered;
  if (typeof ingestAddress === "string") {
    const local = localPartOf(normalizeAddress(ingestAddress)).split("+")[0];
    if (INBOXES.has(local)) return local;
  }
  return fromHeaders("to", "cc");
}

/**
 * 取り込まない理由。ヘッダーと封筒の送り主だけで決める（本文は読まない）。
 * 取り込むメールは null。写し（`mode: "copy"`）では封筒の送り主を見ない
 * （転送したサーバーのアドレスで、元の送り主ではないため）。
 */
export function skipReason(headers, { envelopeFrom, mode = "direct" } = {}) {
  const header = (name) => headers?.get?.(name) ?? null;
  // お問い合わせフォーム（src/contact.js）とバックエンドの通報のお知らせが
  // 付ける印。フォームの内容は送ったときに取り込み済み。
  if (header("x-niarim-origin") !== null) return "own-service";

  const senders = headerAddresses(header("from"));
  if (mode === "direct") {
    const envelope =
      typeof envelopeFrom === "string" ? envelopeFrom.trim() : "";
    if (!envelope || envelope === "<>") return "bounce";
    senders.unshift(envelope);
  }
  if (senders.some(isOwnDomain)) return "own-domain";
  if (
    senders.some((address) =>
      ["mailer-daemon", "postmaster"].includes(localPartOf(address)),
    )
  ) {
    return "bounce";
  }
  const autoSubmitted = firstToken(header("auto-submitted"));
  if (autoSubmitted && autoSubmitted !== "no") return "auto-submitted";
  if (["bulk", "junk", "list"].includes(firstToken(header("precedence")))) {
    return "bulk";
  }
  if (header("list-id") !== null) return "bulk";
  if (firstToken(header("content-type")) === "multipart/report")
    return "bounce";
  return null;
}

/**
 * メールの先頭 [maxBytes] バイトまでを読む。`source` はストリーム・
 * バイト列・文字列のどれでもよい。超えたときは最後の改行で切り（行の
 * 途中で切らない）、`cut` を真にする。
 */
export async function readPrefix(source, maxBytes) {
  if (typeof source === "string") {
    return cutBytes(new TextEncoder().encode(source), maxBytes);
  }
  if (source instanceof Uint8Array) return cutBytes(source, maxBytes);
  if (source instanceof ArrayBuffer) {
    return cutBytes(new Uint8Array(source), maxBytes);
  }
  if (!source || typeof source.getReader !== "function") {
    throw new TypeError("the mail is not a stream or bytes");
  }
  const reader = source.getReader();
  const chunks = [];
  let total = 0;
  let cut = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
      chunks.push(chunk);
      total += chunk.byteLength;
      if (total > maxBytes) {
        cut = true;
        break;
      }
    }
  } finally {
    if (cut) await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const length = Math.min(total, maxBytes);
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    if (offset >= length) break;
    const part = chunk.subarray(0, length - offset);
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return endAtLine(bytes, cut);
}

function cutBytes(bytes, maxBytes) {
  const cut = bytes.byteLength > maxBytes;
  return endAtLine(cut ? bytes.subarray(0, maxBytes) : bytes, cut);
}

function endAtLine(bytes, cut) {
  if (!cut) return { bytes, cut };
  const lastLineEnd = bytes.lastIndexOf(10);
  return {
    bytes: lastLineEnd > 0 ? bytes.subarray(0, lastLineEnd + 1) : bytes,
    cut,
  };
}

/** ログに出してよい例外の名前（文は出さない。アドレスが入りうるため）。 */
export function errorName(error) {
  const code = error && typeof error.code === "string" ? error.code : "";
  if (/^E[A-Z]{2,40}$/.test(code)) return code;
  const name = error && typeof error.name === "string" ? error.name : "";
  return /^[A-Za-z]{1,40}$/.test(name) ? name : "UnknownError";
}

/**
 * メール1通を写しにする。返すのは `{ payload }`（送る写し）か
 * `{ code }`（取り込まない理由の符号。ログに出してよい）。投げない。
 *
 * - `envelopeFrom`・`envelopeTo`：封筒の送り主と宛先。封筒の無い受け口は
 *   `envelopeTo: null`（写しとして扱う）。
 * - `ingestAddresses`：写しを受け取るアドレスの一覧。
 * - `receivedAt`：受け取った時刻（ISO 8601）。
 */
export async function mailToInquiry(
  raw,
  {
    envelopeFrom,
    envelopeTo = null,
    ingestAddresses = [],
    receivedAt = new Date().toISOString(),
  } = {},
) {
  const route = envelopeRoute(envelopeTo, ingestAddresses);
  if (!route) return { code: "skipped:other-recipient" };

  let prefix;
  try {
    prefix = await readPrefix(raw, MAIL_PARSE_MAX_BYTES);
  } catch (error) {
    return { code: `raw-unreadable:${errorName(error)}` };
  }
  const headers = headerBlock(prefix.bytes);
  const reason = skipReason(headers, { envelopeFrom, mode: route.mode });
  if (reason) return { code: `skipped:${reason}` };

  const inbox =
    route.mode === "direct"
      ? route.inbox
      : originalInbox(headers, envelopeTo ?? undefined);
  if (!inbox) return { code: "skipped:no-original-recipient" };

  let parsed;
  try {
    const { default: PostalMime } = await loadPostalMime();
    parsed = await PostalMime.parse(prefix.bytes, {
      maxNestingDepth: 32,
      maxPartCount: 200,
      maxRfc822NestingDepth: 2,
      maxForwardedAddresses: 200,
      attachmentEncoding: "arraybuffer",
    });
  } catch (error) {
    return { code: `parse-failed:${errorName(error)}` };
  }

  const payload = mailPayload({
    parsed,
    // 写しの封筒の送り主は転送したサーバーなので、送り主の代わりにしない。
    envelopeFrom: route.mode === "direct" ? envelopeFrom : undefined,
    messageId: headers.get("message-id"),
    inbox,
    receivedAt,
    rawCut: prefix.cut,
  });
  if (!payload) return { code: "invalid-sender" };
  return { payload };
}

/**
 * バックエンドへ送る写し。送り主のアドレスが読めないときは null。
 * 保存するのは、宛先・送り主の名前とアドレス・件名・本文（テキスト。
 * HTML だけのメールは文字にしたもの）・添付ファイルの名前と種類と
 * 大きさ・受け取った時刻。添付の中身は送らない。
 */
export function mailPayload({
  parsed,
  envelopeFrom,
  messageId,
  inbox,
  receivedAt,
  rawCut = false,
}) {
  let truncated = rawCut;
  const sender = firstMailbox(parsed.from);
  let email = sender?.address?.trim() ?? "";
  if (!isValidEmail(email)) {
    email = typeof envelopeFrom === "string" ? envelopeFrom.trim() : "";
  }
  if (!isValidEmail(email)) return null;

  const name = clip(singleLine(sender?.name ?? ""), NAME_MAX_LENGTH);
  const subject = clip(singleLine(parsed.subject ?? ""), SUBJECT_MAX_LENGTH);
  if (subject.cut) truncated = true;

  const bodyText =
    typeof parsed.text === "string" && parsed.text.trim()
      ? parsed.text
      : typeof parsed.html === "string"
        ? htmlToText(parsed.html)
        : "";
  const body = clipMessage(cleanBody(bodyText));
  if (body.cut) truncated = true;

  const listed = (parsed.attachments ?? []).filter(
    (attachment) => attachment && !attachment.related,
  );
  // 読めた範囲の最後で切れた添付は、大きさが本当の値より小さいので出さない。
  if (rawCut && listed.length) listed.pop();
  if (listed.length > MAX_ATTACHMENTS) truncated = true;
  const attachments = listed
    .slice(0, MAX_ATTACHMENTS)
    .map((attachment, index) => attachmentMeta(attachment, index));

  const id = normalizedMessageId(messageId);
  return {
    source: "mail",
    toAddress: inbox,
    name: name.text,
    email,
    subject: subject.text,
    message: body.text,
    attachments,
    receivedAt,
    ...(id ? { messageId: id } : {}),
    ...(truncated ? { truncated: true } : {}),
  };
}

function firstMailbox(from) {
  if (!from) return null;
  if (typeof from.address === "string") return from;
  if (Array.isArray(from.group)) return from.group[0] ?? null;
  return null;
}

function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= EMAIL_MAX_LENGTH &&
    EMAIL_RE.test(value)
  );
}

function normalizedMessageId(value) {
  if (typeof value !== "string") return "";
  const id = value.trim();
  if (
    !id ||
    id.length > MESSAGE_ID_MAX_LENGTH ||
    /[\u0000-\u001f\u007f]/.test(id)
  ) {
    return "";
  }
  return id;
}

function singleLine(value) {
  return String(value)
    .replace(LINE_CONTROL_CHARACTERS, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 文字数（UTF-16 の長さ。バックエンドと同じ数え方）で切る。 */
function clip(text, maxLength) {
  if (text.length <= maxLength) return { text, cut: false };
  return {
    text: cutAtCodePoint(text, maxLength - 1).trimEnd() + "…",
    cut: true,
  };
}

function cutAtCodePoint(text, length) {
  let end = Math.max(0, length);
  const code = text.charCodeAt(end - 1);
  // サロゲートペアの前半で終わらない。
  if (code >= 0xd800 && code <= 0xdbff) end -= 1;
  return text.slice(0, end);
}

function cleanBody(text) {
  return String(text)
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARACTERS, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** 本文を上限の文字数に収める。超えたときは末尾に印を付ける。 */
function clipMessage(text) {
  if (text.length <= MESSAGE_MAX_LENGTH) return { text, cut: false };
  const room = MESSAGE_MAX_LENGTH - TRUNCATION_MARK.length;
  return {
    text: cutAtCodePoint(text, room).trimEnd() + TRUNCATION_MARK,
    cut: true,
  };
}

function attachmentMeta(attachment, index) {
  const name =
    sanitizeFilename(attachment.filename) || `attachment-${index + 1}`;
  const type =
    typeof attachment.mimeType === "string" &&
    attachment.mimeType &&
    attachment.mimeType.length <= ATTACHMENT_TYPE_MAX_LENGTH
      ? attachment.mimeType
      : "application/octet-stream";
  const content = attachment.content;
  const size =
    content && typeof content.byteLength === "number"
      ? content.byteLength
      : typeof content === "string"
        ? content.length
        : 0;
  return { name, type, size };
}

// パスの区切りより前と制御文字を取り除く。長い名前は拡張子の側を残す。
function sanitizeFilename(name) {
  if (typeof name !== "string") return "";
  const base = name.split(/[\\/]/).pop() || "";
  const cleaned = base.replace(FILENAME_UNSAFE, "").trim();
  if (cleaned.length <= ATTACHMENT_NAME_MAX_LENGTH) return cleaned;
  let tail = cleaned.slice(-ATTACHMENT_NAME_MAX_LENGTH);
  const code = tail.charCodeAt(0);
  if (code >= 0xdc00 && code <= 0xdfff) tail = tail.slice(1);
  return tail.trim();
}

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  copy: "©",
  reg: "®",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  yen: "¥",
  laquo: "«",
  raquo: "»",
  middot: "·",
  bull: "•",
};

function decodeEntities(text) {
  return text.replace(
    /&(#x[0-9a-f]{1,6}|#[0-9]{1,7}|[a-z]{2,8});/gi,
    (all, body) => {
      if (body[0] === "#") {
        const code =
          body[1] === "x" || body[1] === "X"
            ? parseInt(body.slice(2), 16)
            : parseInt(body.slice(1), 10);
        if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return all;
        if (code >= 0xd800 && code <= 0xdfff) return all;
        return String.fromCodePoint(code);
      }
      return NAMED_ENTITIES[body.toLowerCase()] ?? all;
    },
  );
}

/**
 * HTML だけのメールの本文を文字にする（タグを外し、段落・改行を
 * 改行にする）。表示はしないので、見た目の再現はしない。
 */
export function htmlToText(html) {
  const text = String(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|head|title|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replace(/<br\b[^>]*>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(
      /<\/?(p|div|tr|table|ul|ol|h[1-6]|blockquote|pre|section|article|header|footer|hr)\b[^>]*>/gi,
      "\n",
    )
    .replace(/<(td|th)\b[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "");
  return decodeEntities(text)
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t\f\v]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * support@・contact@ のメールを管理画面へ取り込む Email Worker。
 * Cloudflare Email Routing のルールで、宛先を「Worker へ送る
 * （niarim-web）」にしたアドレスのメールで呼ばれる。メールを写しに
 * する処理は src/mail-inquiry.js（受け取り方に依らない）。
 *
 * 使い方は2通り。
 * - 直接受ける：support@・contact@ そのもののルールを Worker にする。
 *   Worker の Secret `MAIL_FORWARD_TO`（アドレスごとに変えるときは
 *   `MAIL_FORWARD_TO_SUPPORT`・`MAIL_FORWARD_TO_CONTACT`）のメールボックスへ
 *   まず転送し、転送の失敗はそのまま投げる（Email Routing が失敗として
 *   扱う）。転送先を決めていないと転送せず、メールはどのメールボックスにも
 *   残らない（ログに `forward-not-configured` を出す）。
 * - 写しを受ける：メールボックスは別のメールサーバーに置いたまま、
 *   そのサーバーが support@・contact@ のメールの写しを取り込み用の
 *   アドレスへ転送する。取り込み用のアドレスは Worker の変数
 *   `MAIL_INGEST_ADDRESSES`（カンマ区切り）。`MAIL_FORWARD_TO` は
 *   決めない（転送しない）。元の宛先はヘッダーから探す。
 *
 * 取り込みは `ctx.waitUntil` で走らせ、失敗しても投げない（転送を
 * 止めたり、送り主へエラーを返したりしない）。ログには決まった符号と
 * HTTP の状態だけを出す（アドレス・件名・本文・Message-ID は出さない）。
 */
import {
  addressList,
  errorName,
  mailInbox,
  mailToInquiry,
} from "./mail-inquiry.js";
import { backendBaseUrl } from "./utils.js";

/** 転送先。アドレスごとの指定があればそれ、無ければ共通の宛先、無ければ null。 */
export function forwardDestination(env, inbox) {
  const specific =
    inbox === "support"
      ? env.MAIL_FORWARD_TO_SUPPORT
      : inbox === "contact"
        ? env.MAIL_FORWARD_TO_CONTACT
        : undefined;
  for (const value of [specific, env.MAIL_FORWARD_TO]) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

/**
 * Email Routing から呼ばれる入口。転送先があれば先に転送し、取り込みを
 * `ctx.waitUntil` で走らせる。
 */
export async function handleEmail(message, env, ctx) {
  const receivedAt = new Date().toISOString();
  const directInbox = mailInbox(message.to);
  const destination = forwardDestination(env, directInbox);
  if (destination) {
    await message.forward(destination);
  } else if (directInbox) {
    logIntake("forward-not-configured", undefined, "error");
  }

  const job = ingestMail(message, env, receivedAt).then(
    ({ code, status }) => logIntake(code, status),
    (error) => logIntake("ingest-failed", undefined, "error", errorName(error)),
  );
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(job);
  else await job;
}

function logIntake(code, status, level = "log", error) {
  const entry = { mailIntake: code };
  if (status !== undefined) entry.status = status;
  if (error) entry.error = error;
  (level === "error" ? console.error : console.log)(JSON.stringify(entry));
}

/**
 * 写しを作ってバックエンドへ送る。投げずに結果の符号を返す
 * （予期しない失敗だけは投げ、呼び出し側でログにする）。
 */
export async function ingestMail(message, env, receivedAt) {
  const base = backendBaseUrl(env);
  const secret = env.INQUIRY_INGEST_SECRET;
  if (!base || typeof secret !== "string" || !secret) {
    return { code: "ingest-not-configured" };
  }

  const result = await mailToInquiry(message.raw, {
    envelopeFrom: message.from,
    envelopeTo: typeof message.to === "string" ? message.to : "",
    ingestAddresses: addressList(env.MAIL_INGEST_ADDRESSES),
    receivedAt,
  });
  if (!result.payload) return { code: result.code };

  let response;
  try {
    response = await fetch(new URL("inquiries", base).href, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Inquiry-Secret": secret,
      },
      body: JSON.stringify(result.payload),
      // Workers では redirect: "error" が使えないため manual にする
      // （contact.js と同じ）。
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    return { code: `backend-unreachable:${errorName(error)}` };
  }
  if (response.status === 201) return { code: "stored", status: 201 };
  if (response.status === 200) return { code: "duplicate", status: 200 };
  return { code: "backend-rejected", status: response.status };
}

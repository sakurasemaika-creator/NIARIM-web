/**
 * MTA-STS ポリシー配信専用の最小 Worker（RFC 8461）。
 *
 * https://mta-sts.miranima-studio.com/.well-known/mta-sts.txt に対して
 * ポリシー本文だけを返す。サイト本体の Worker（niarim-web）とは分離し、
 * こちらが壊れてもサイトに影響しないようにする。
 *
 * 現在は mode: testing（配信経路の TLS 失敗を TLS-RPT で観測する段階）。
 * enforce へ進む条件と手順は workers/mta-sts/README.md を参照。
 * ポリシーを変えたら DNS の _mta-sts TXT の id も必ず更新すること。
 */
export const MTA_STS_POLICY = [
  "version: STSv1",
  "mode: testing",
  "mx: miranima-mail.sakura.ne.jp",
  "max_age: 86400",
  "",
].join("\n");

const POLICY_PATH = "/.well-known/mta-sts.txt";

function textResponse(status, body, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain",
      "Content-Length": String(new TextEncoder().encode(body).length),
      // ポリシー変更（testing → enforce 等）が長く古いまま配信されないよう
      // HTTP キャッシュは短めにする。送信側の保持期間は本文の max_age が決める。
      "Cache-Control": "public, max-age=3600",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Referrer-Policy": "no-referrer",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== POLICY_PATH) {
      return textResponse(404, "Not Found\n");
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return textResponse(405, "Method Not Allowed\n", {
        Allow: "GET, HEAD",
      });
    }
    const response = textResponse(200, MTA_STS_POLICY);
    if (request.method === "HEAD") {
      return new Response(null, {
        status: response.status,
        headers: response.headers,
      });
    }
    return response;
  },
};

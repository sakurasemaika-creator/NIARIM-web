/**
 * 公開サイトの正規ドメイン・正規スキームへの転送。
 *
 * 旧い公開ホスト（Workers の既定のサブドメイン）で開かれたページは、
 * SITE_ORIGIN の正規ドメインへ恒久転送する。正規ドメインでも http:// で
 * 開かれたページは https:// へ恒久転送する（http のまま200を返すと
 * 同じページの重複URLになるため）。API・POST等は転送しない
 * （アプリ・フォームの送信先を変えないため）。プレビューの版のホスト
 * （"<version>-niarim-web..."）は対象外。
 */
export const LEGACY_SITE_HOSTS = ["niarim-web.niarim.workers.dev"];

export function canonicalRedirect(request, env) {
  if (!env || !env.SITE_ORIGIN) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return null;
  let target;
  try {
    target = new URL(env.SITE_ORIGIN);
  } catch {
    return null;
  }
  const legacyHost = LEGACY_SITE_HOSTS.includes(url.hostname);
  // Only when the canonical origin itself is https: a local preview sets
  // SITE_ORIGIN to its own http://127.0.0.1 address, and redirecting
  // that to itself would loop.
  const insecureCanonical =
    url.protocol === "http:" &&
    target.protocol === "https:" &&
    url.hostname === target.hostname;
  if (!legacyHost && !insecureCanonical) return null;
  target.pathname = url.pathname;
  target.search = url.search;
  return Response.redirect(target.toString(), 301);
}

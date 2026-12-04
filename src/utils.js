/**
 * Worker共通ユーティリティ
 */
export function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

/**
 * バックエンド（NIARIM_PUBLIC_API_BASE_URL）の基準のURL。末尾は「/」。
 * https のホストだけを受け付け、それ以外は null。
 */
export function backendBaseUrl(env) {
  const base = env.NIARIM_PUBLIC_API_BASE_URL;
  if (typeof base !== "string" || !/^https:\/\/[a-z0-9.-]+\/?$/i.test(base))
    return null;
  return base.endsWith("/") ? base : base + "/";
}

# MTA-STS ポリシー配信 Worker（mta-sts）

`https://mta-sts.miranima-studio.com/.well-known/mta-sts.txt` で MTA-STS
ポリシー（RFC 8461）を返す専用 Worker。サイト本体の Worker（`niarim-web`、
リポジトリ直下の `wrangler.jsonc`）とは別物で、互いに影響しない。

現在のポリシー（`src/worker.js`）:

```text
version: STSv1
mode: testing
mx: miranima-mail.sakura.ne.jp
max_age: 86400
```

## デプロイ

このディレクトリで `npx wrangler deploy`。DNS 登録前でも
`https://mta-sts.niarim.workers.dev/.well-known/mta-sts.txt` で応答を確認できる
（ポリシー本文は公開情報のため workers.dev を有効にしている）。

## DNS・ルート割当（所有者が Cloudflare ダッシュボードで実施）

順序厳守: Worker デプロイ → A レコード → ルート割当と確認 → TXT は最後。

1. DNS → Records → Add record: 種別 `A`、名前 `mta-sts`、IPv4 アドレス
   `192.0.2.1`（ダミー）、プロキシ有効（オレンジ雲）、TTL Auto。
   `AAAA` は登録しない。
2. Workers & Pages → `mta-sts` → Settings → Domains & Routes → Add route:
   ルート `mta-sts.miranima-studio.com/.well-known/mta-sts.txt`、ゾーン
   `miranima-studio.com`。対象パス以外もこの Worker で 404 にしたい場合は
   `mta-sts.miranima-studio.com/*` でもよい（どちらか一方）。
3. `curl -i https://mta-sts.miranima-studio.com/.well-known/mta-sts.txt` で
   200・`Content-Type: text/plain`・上記本文を確認する。
4. 最後に DNS → Records → Add record: 種別 `TXT`、名前 `_mta-sts`、値
   `v=STSv1; id=2026121701`、TTL 300。ポリシー本文を変えるたびに `id` を
   更新する（日時＋連番）。

## enforce へ進む条件

- TLS-RPT（`_smtp._tls` TXT）のレポートを 2 週間以上観測し、証明書不一致・
  STARTTLS 不可などの失敗が無いこと。
- さくら MX（`miranima-mail.sakura.ne.jp`）の STARTTLS 証明書がそのホスト名に
  対して有効であること（testing＋TLS-RPT がその確認手段）。
- 満たしたら `src/worker.js` を `mode: enforce`、`max_age: 604800` に変えて
  再デプロイし、DNS の `_mta-sts` TXT の `id` を更新する。`max_age` は
  604800（1 週間）より伸ばさない（問題時にポリシーを引っ込める猶予のため）。

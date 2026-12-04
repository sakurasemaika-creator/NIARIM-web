# CLAUDE.md

## NIARIM全面監査

ユーザーが全面監査の実行・再開を明示した場合は、`AGENTS.md` と[全面監査の開始入口](docs/work-audit/FULL_AUDIT_ENTRYPOINT.md)に従う。**Claudeは各巡の判定・記録に加えて、要修正・DISCの製品修正も担当する（2026-11-23のユーザー指定「次からは修正もClaudeにお願いします」）。全面監査はAIだけで可能な範囲を書くもので、実機確認と法務確認は除く。**進行中は安全なチェックポイントで進捗と差分を保存し、最新Policyを読み直して続ける。 Claudeのサブエージェントやワークフローにも同じ監査範囲を適用する。

## 文言の決まり

- NIARIMだけの機能だと言い切らない（独自・ならでは・唯一・only・unique・独有など）。他のアプリに似た機能があり得るため、「おすすめ機能」のような言い方にする（所有者の依頼、2026-11-24）。「NIARIM独自の会員登録は必要ありません」のように、NIARIMの中の決まりを言うだけの文は対象外。

## メールで届いたお問い合わせ（Email Worker）

- `src/mail-inquiry.js`（メール1通→管理画面の写し。環境変数・通信・転送に触れない）と `src/mail-intake.js`（Email Worker）。受け取り方は「Workerで直接受けて `MAIL_FORWARD_TO` へ転送する」と「メールボックスのサーバーが転送した写しを `MAIL_INGEST_ADDRESSES` で受ける（転送しない）」の2通り。所有者の手順は受信の経路が分かるまで保留（README「メールで届いたお問い合わせの取り込み」）。
- 転送先・取り込み用のアドレスは所有者が Cloudflare の Secret に入れる。所有者のメールボックスのアドレスをコード・設定・テスト・文書・コミットに書かない（テストは example.com の作ったアドレス）。
- サービスから support@・contact@ へ送るメールには `X-Niarim-Origin` を付ける（フォームは `contact-form`、バックエンドの通報のお知らせは `moderation-notice`）。付けないと管理画面に取り込まれる。

## 日本語のユーザー向け文章と yomiyasu

- 上流 `nanaism/yomiyasu` の Agent Skill（SKILL.md記載のversion 3.4.1、上流commit `3979c750b5e1fe9892bd47bb354f0fb51d534ff2`）を `.claude/skills/yomiyasu/` と `.agents/skills/yomiyasu/` に導入している。両方の内容を同一に保つ。
- 日本語のWeb向け文章を新規作成・推敲するときは、草稿後の文章確認にこのスキルを使う。対象はトップページ、機能紹介、FAQ、ヘルプ、お知らせ、問い合わせ案内など、読者に見せる文章。
- HTML・JavaScript・CSS・識別子・i18nキー・URL・属性・プレースホルダーなどのコード構造をスキルに通さない。翻訳辞書は日本語の値だけを推敲し、キー・変数・タグ・プレースホルダー・HTML/Markdown構造を保持する。
- 適用対象は日本語だけ。他の6言語の翻訳はこのスキルで書き換えず、7言語の意味の一致は既存の翻訳確認手順で別に検証する。
- 利用規約・プライバシーポリシー等の法的文書は、所有者から明示的な変更依頼がない限り対象外。導入を理由に既存文言を一括変更しない。意味・条件・否定・例外・断定の強さを変えず、検査を実行していない場合は実行済みと報告しない。
- 既存の「NIARIMだけの機能と言い切らない」という文言ルールを引き続き優先する。

## Scrolltide AI Studio skill

For scroll-driven website scenes, scrollytelling, or desktop/mobile checkpoint visual QA, use the
local `.claude/skills/scrolltide-ai-studio/SKILL.md` and its `project-rules.md`. This is an optional
technique and QA toolkit: the repository's own design brief, architecture, and user instructions
remain authoritative. Do not add scroll animation to pages that do not need it.

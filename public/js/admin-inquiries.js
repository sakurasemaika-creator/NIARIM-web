/**
 * NIARIM の管理ページ（/admin/）の「support@」「contact@」の画面。
 *
 * 宛先ごとに別のタブ（support@ はフォーム経由とメール直送、contact@ は
 * メール直送）。お問い合わせを一覧で見て、対応済み・未対応を切り替える。
 * ログイン・確かめるダイアログ・お知らせは /js/admin.js のものを使う
 * （admin.js が宛先ごとに create(ctx, { box }) を呼ぶ）。一覧・詳細の取得と状態の
 * 変更は admin-core.js（listInquiries・getInquiry・resolveInquiry・
 * reopenInquiry・replyInquiry）、文字はすべて textContent で出す。
 *
 * 返信は詳細のフォームから送る。送信元アドレスはラジオボタンで選び、
 * 既定は問い合わせの宛先（送信者が選んだほう）にする。送信前に確認
 * ダイアログで送信先・送信元・本文を確かめる。送った返信は履歴に残る。
 * メールアプリで返信するボタンも残してある。
 */
(() => {
  "use strict";

  const A = window.NiarimAdmin;
  if (!A) return;
  const byId = (id) => document.getElementById(id);

  /** The admin view of one address ("support" or "contact"); null when the
   *  page has no such view. */
  function create(ctx, { box } = {}) {
    if (!A.INQUIRY_TO_ADDRESSES.includes(box) || box === "all") return null;
    const view = `inquiries-${box}`;
    const root = byId(`admin-view-${view}`);
    if (!root) return null;
    const h = ctx.h;
    const api = () => ctx.api();
    const part = (name) => byId(`admin-inquiry-${box}-${name}`);

    const el = {
      tabs: Array.from(root.querySelectorAll("[data-inquiry-status]")),
      source: part("source"),
      reload: part("reload"),
      summary: part("summary"),
      status: part("status"),
      list: part("list"),
      more: part("more"),
    };

    const state = {
      status: "open",
      source: "all",
      pager: null,
      generation: 0,
      items: new Map(),
      cards: new Map(),
      expanded: new Set(),
      busy: new Set(),
      // 返信フォームの下書き（問い合わせ ID → { from, text }）。カードを
      // 描き直しても消えないよう、ここに残す。送信が終わったら消す。
      drafts: new Map(),
      // null: never asked; "ok" / "failed": how the first page went.
      loaded: null,
    };

    // ---- Helpers ---------------------------------------------------------

    function inquiryKey(inquiry) {
      return "inquiry:" + A.inquiryIdOf(inquiry);
    }

    function setStatus(message) {
      el.status.textContent = message || "";
    }

    /** A 404 without a code here means the backend has no such route. */
    function inquiryErrorText(error) {
      if (error && error.status === 404 && !error.code)
        return "サーバーがこの操作を受け付けませんでした。バックエンドを最新にデプロイしてから、もう一度お試しください。";
      return (error && error.message) || "操作できませんでした。";
    }

    function badge(label, kind) {
      return h("span", { class: "admin-badge", dataset: { kind } }, label);
    }

    function block(title, ...children) {
      return h(
        "section",
        { class: "admin-block" },
        h("h4", null, title),
        ...children,
      );
    }

    function isBusy(inquiry) {
      return state.busy.has(inquiryKey(inquiry));
    }

    function syncBusy() {
      for (const [id, card] of state.cards) {
        const inquiry = state.items.get(id);
        if (!inquiry) continue;
        const busy = isBusy(inquiry);
        if (busy) card.setAttribute("aria-busy", "true");
        else card.removeAttribute("aria-busy");
        for (const button of card.querySelectorAll("button[data-action]"))
          if (button.dataset.action !== "detail") button.disabled = busy;
      }
    }

    function setBusy(inquiry, on) {
      const key = inquiryKey(inquiry);
      if (on) state.busy.add(key);
      else state.busy.delete(key);
      syncBusy();
    }

    // ---- Cards -----------------------------------------------------------

    function attachmentLine(attachment) {
      if (!attachment || typeof attachment !== "object") return null;
      const name = A.text(attachment.name) || "（名前なし）";
      const type = A.text(attachment.type);
      const size = A.formatAttachmentSize(attachment.size);
      const detail = [type, size].filter(Boolean).join("・");
      return h("li", { dir: "auto" }, detail ? `${name}（${detail}）` : name);
    }

    function renderAttachments(inquiry) {
      const attachments = Array.isArray(inquiry.attachments)
        ? inquiry.attachments
        : [];
      if (!attachments.length) return null;
      const lines = attachments.map(attachmentLine).filter(Boolean);
      if (!lines.length) return null;
      return block(
        "添付ファイル",
        h("ul", { class: "admin-attachments" }, lines),
      );
    }

    function draftFor(inquiry) {
      const id = A.inquiryIdOf(inquiry);
      let draft = state.drafts.get(id);
      if (!draft) {
        draft = {
          from: A.inquiryReplyFromAddress(inquiry.toAddress),
          text: "",
        };
        state.drafts.set(id, draft);
      }
      return draft;
    }

    function renderReplyHistory(inquiry) {
      const replies = Array.isArray(inquiry.replies) ? inquiry.replies : [];
      if (!replies.length) return null;
      return block(
        "返信の履歴",
        h(
          "ul",
          { class: "admin-replies" },
          replies.map((reply) =>
            h(
              "li",
              null,
              h(
                "p",
                { class: "admin-meta" },
                `送信元：${A.text(reply.from) || "不明"}`,
                reply.sentAt
                  ? `・送信日時：${A.formatJstDateTime(reply.sentAt) || "不明"}`
                  : "",
              ),
              h(
                "p",
                { class: "admin-reason", dir: "auto" },
                A.text(reply.text),
              ),
            ),
          ),
        ),
      );
    }

    function renderReply(inquiry) {
      const id = A.inquiryIdOf(inquiry);
      const email = A.text(inquiry.email);
      const subject = A.text(inquiry.subject);
      const draft = draftFor(inquiry);
      const fromRadios = A.INQUIRY_REPLY_FROM_ADDRESSES.map((address) => {
        const input = h("input", {
          type: "radio",
          name: `inquiry-reply-from-${id}`,
          value: address,
          checked: draft.from === address,
        });
        input.addEventListener("change", () => {
          draft.from = address;
        });
        return h(
          "div",
          { class: "admin-field-check" },
          h("label", null, input, h("span", null, address)),
        );
      });
      const textId = `inquiry-reply-text-${id}`;
      const textArea = h("textarea", {
        id: textId,
        rows: "6",
        maxlength: "10000",
      });
      textArea.value = draft.text;
      textArea.addEventListener("input", () => {
        draft.text = textArea.value;
      });
      const sendButton = actionButton(
        inquiry,
        "reply",
        "送信内容を確認する",
        isBusy(inquiry),
      );
      const mailButton = h(
        "button",
        { type: "button", class: "admin-button" },
        "メールアプリで返信する",
      );
      mailButton.addEventListener("click", () => {
        // The sender chose this address: A.mailtoUrl encodes it so a local
        // part containing "?bcc=…&body=…" cannot become mail headers.
        const url = A.mailtoUrl(email, subject);
        if (url) window.location.href = url;
      });
      return [
        renderReplyHistory(inquiry),
        block(
          "返信する",
          email
            ? h("p", null, `返信先：${email}`)
            : h("p", null, "返信先のメールアドレスがありません。"),
          h("p", { class: "admin-small" }, "送信元アドレス"),
          h("div", { class: "admin-radios" }, fromRadios),
          h(
            "div",
            { class: "admin-field" },
            h("label", { for: textId }, "返信の本文"),
            textArea,
          ),
          h("div", { class: "admin-actions" }, sendButton),
          h(
            "p",
            { class: "admin-small" },
            "送信前に内容を確認します。送信すると、このお問い合わせは「対応済み」になります。",
          ),
          email ? mailButton : null,
        ),
      ];
    }

    function actionButton(inquiry, action, label, busy) {
      return h(
        "button",
        {
          type: "button",
          class: "admin-button",
          dataset: { action, inquiryId: A.inquiryIdOf(inquiry) },
          disabled: busy && action !== "detail",
        },
        label,
      );
    }

    function renderActions(inquiry, detailed) {
      const busy = isBusy(inquiry);
      const buttons = [];
      buttons.push(
        actionButton(
          inquiry,
          "detail",
          detailed ? "詳細を閉じる" : "詳細を見る",
          busy,
        ),
      );
      if (inquiry.status === "resolved")
        buttons.push(actionButton(inquiry, "reopen", "未対応に戻す", busy));
      else
        buttons.push(actionButton(inquiry, "resolve", "対応済みにする", busy));
      return h("div", { class: "admin-actions" }, buttons);
    }

    /** Who sent it: a mail shows its From, a form the name and address
     *  typed into it. */
    function senderParts(inquiry) {
      const name = A.text(inquiry.name);
      const email = A.text(inquiry.email);
      if (inquiry.source === "mail") {
        const from = name && email ? `${name} <${email}>` : name || email;
        return from ? [`・差出人：${from}`] : [];
      }
      return [
        name ? `・お名前：${name}` : "",
        email ? `・メールアドレス：${email}` : "",
      ];
    }

    /** The receiving server's SPF/DKIM/DMARC verdict for a mail inquiry.
     *  A failure (or no recorded result) means the From address may be
     *  spoofed: do not trust it for account actions or send it anything
     *  sensitive. A pass proves the sending domain, not the person. */
    function senderAuthBadge(inquiry) {
      if (inquiry.source !== "mail") return null;
      const auth =
        inquiry.senderAuth && typeof inquiry.senderAuth === "object"
          ? inquiry.senderAuth
          : null;
      const result = (value) =>
        [
          "pass",
          "fail",
          "softfail",
          "neutral",
          "none",
          "temperror",
          "permerror",
        ].includes(value)
          ? value
          : "unknown";
      const detail = auth
        ? `（SPF ${result(auth.spf)}・DKIM ${result(auth.dkim)}・DMARC ${result(auth.dmarc)}）`
        : "";
      if (auth && auth.verdict === "pass")
        return badge(`差出人認証：成功${detail}`, "ok");
      if (auth && auth.verdict === "fail")
        return badge(`差出人認証：失敗・なりすましの可能性${detail}`, "warn");
      return badge(`差出人認証：未確認${detail}`, "warn");
    }

    function renderCard(inquiry) {
      const id = A.inquiryIdOf(inquiry);
      const detailed = state.expanded.has(id);
      const status = A.labelOf(A.INQUIRY_STATUS_LABELS, inquiry.status);
      const source = A.labelOf(A.INQUIRY_SOURCE_LABELS, inquiry.source);
      const kind = A.inquiryKindLabel(inquiry.kind);
      const subject = A.text(inquiry.subject);
      const receivedAt = A.inquiryReceivedAt(inquiry);
      const message = A.text(inquiry.message);
      const badges = [badge(status, inquiry.status)];
      if (source) badges.push(badge(`送信元：${source}`));
      if (kind) badges.push(badge(kind));
      const authBadge = senderAuthBadge(inquiry);
      if (authBadge) badges.push(authBadge);
      return h(
        "article",
        {
          class: "admin-card",
          tabindex: "-1",
          "aria-busy": isBusy(inquiry) ? "true" : null,
          dataset: { inquiryId: id, status: inquiry.status || "" },
        },
        h(
          "header",
          { class: "admin-card-head" },
          h(
            "h3",
            { class: "admin-card-title", dir: "auto" },
            subject || "（件名なし）",
          ),
          h("p", { class: "admin-badges" }, badges),
          h(
            "p",
            { class: "admin-meta" },
            `受付：${A.formatJstDateTime(receivedAt) || "不明"}`,
            A.formatJstDateTime(inquiry.deleteAt)
              ? `・保存期限：${A.formatJstDateTime(inquiry.deleteAt)}`
              : "",
            ...senderParts(inquiry),
          ),
        ),
        block(
          "お問い合わせ内容",
          h(
            "p",
            { class: "admin-reason", dir: "auto" },
            message
              ? detailed
                ? message
                : A.shorten(message, 240)
              : "（本文なし）",
          ),
          inquiry.truncated === true
            ? h(
                "p",
                { class: "admin-small admin-muted" },
                "メールが大きいため、本文や添付ファイルの一覧は一部だけを保存しています。全文と添付ファイルはメールボックスで確認してください。",
              )
            : null,
        ),
        detailed ? renderAttachments(inquiry) : null,
        detailed ? renderReply(inquiry) : null,
        renderActions(inquiry, detailed),
      );
    }

    function focusAction(id, action) {
      const card = state.cards.get(id);
      if (!card || !card.isConnected) return null;
      const button = action
        ? Array.from(card.querySelectorAll("button[data-action]")).find(
            (item) => item.dataset.action === action && !item.disabled,
          )
        : null;
      const target = button || card;
      target.focus();
      return target;
    }

    /** Replaces an inquiry everywhere it is shown, keeping keyboard focus.
     *  When its state changed so it no longer belongs in this filtered
     *  list, the card leaves the list instead. */
    function putInquiry(inquiry) {
      const id = A.inquiryIdOf(inquiry);
      if (!id) return;
      if (
        state.status !== "all" &&
        inquiry.status &&
        inquiry.status !== state.status
      ) {
        const old = state.cards.get(id);
        if (old) {
          const hadFocus = old.contains(document.activeElement);
          old.remove();
          if (hadFocus) el.list.focus();
        }
        state.items.delete(id);
        state.cards.delete(id);
        state.expanded.delete(id);
        updateSummary();
        if (!state.items.size) setStatus(emptyMessage());
        return;
      }
      const old = state.cards.get(id);
      if (!old) return;
      const active = document.activeElement;
      const focused = old.contains(active) ? active.dataset.action || "" : null;
      state.items.set(id, inquiry);
      const next = renderCard(inquiry);
      old.replaceWith(next);
      state.cards.set(id, next);
      updateSummary();
      if (focused !== null) focusAction(id, focused);
    }

    async function refreshInquiry(id) {
      try {
        const result = await api().getInquiry(id);
        const inquiry = result && result.inquiry;
        if (inquiry && A.inquiryIdOf(inquiry)) putInquiry(inquiry);
      } catch (error) {
        if (error && error.code === "NOT_FOUND") {
          const card = state.cards.get(id);
          if (card) card.dataset.stale = "true";
        }
      }
    }

    // ---- List ------------------------------------------------------------

    function emptyMessage() {
      if (state.status === "all") return "お問い合わせはありません。";
      return `${A.labelOf(A.INQUIRY_STATUS_LABELS, state.status)}のお問い合わせはありません。`;
    }

    function updateSummary() {
      el.summary.textContent = state.items.size
        ? `表示中：${state.items.size}件`
        : "";
    }

    function reloadList() {
      state.generation++;
      state.items.clear();
      state.cards.clear();
      state.expanded.clear();
      el.list.replaceChildren();
      el.summary.textContent = "";
      el.more.hidden = true;
      if (!api()) return;
      state.pager = A.createInquiryPager(api(), {
        status: state.status,
        source: state.source,
        toAddress: box,
        limit: 20,
      });
      loadMore();
    }

    async function loadMore() {
      const pager = state.pager;
      if (!pager || pager.loading || pager.done) return;
      const generation = state.generation;
      el.more.disabled = true;
      el.more.textContent = "読み込んでいます…";
      setStatus("読み込んでいます…");
      try {
        const inquiries = await pager.next();
        if (generation !== state.generation || inquiries === null) return;
        for (const inquiry of inquiries) {
          const id = A.inquiryIdOf(inquiry);
          state.items.set(id, inquiry);
          const card = renderCard(inquiry);
          state.cards.set(id, card);
          el.list.append(card);
        }
        state.loaded = "ok";
        setStatus(state.items.size ? "" : emptyMessage());
        updateSummary();
      } catch (error) {
        if (generation !== state.generation) return;
        state.loaded = "failed";
        setStatus(inquiryErrorText(error));
        ctx.handleAuthError(error);
      } finally {
        if (generation === state.generation) {
          el.more.disabled = false;
          el.more.textContent = "もっと読み込む";
          el.more.hidden = pager.done;
        }
      }
    }

    function markStatusTab(status, focus) {
      for (const tab of el.tabs) {
        const on = tab.dataset.inquiryStatus === status;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      }
      el.list.setAttribute(
        "aria-labelledby",
        `admin-inquiry-${box}-tab-${status}`,
      );
    }

    function selectStatus(status, focus) {
      state.status = status;
      markStatusTab(status, focus);
      reloadList();
    }

    // ---- Actions -----------------------------------------------------------

    function startReply(inquiry) {
      const id = A.inquiryIdOf(inquiry);
      const email = A.text(inquiry.email);
      const draft = draftFor(inquiry);
      const text = draft.text.trim();
      if (!email) {
        setStatus("返信先のメールアドレスがありません。");
        return;
      }
      if (!text) {
        setStatus("返信の本文を入力してください。");
        const card = state.cards.get(id);
        const textArea = card
          ? card.querySelector(`#inquiry-reply-text-${id}`)
          : null;
        if (textArea) textArea.focus();
        return;
      }
      ctx.confirmAction({
        title: "返信を送信する",
        text: [
          `返信先：${email}`,
          `送信元：${draft.from}`,
          "",
          ...text.split("\n"),
        ],
        submitLabel: "送信する",
        keys: [inquiryKey(inquiry)],
        run: async () => api().replyInquiry(id, { text, from: draft.from }),
        done(result) {
          state.drafts.delete(id);
          const updated =
            result && typeof result === "object" ? result.inquiry : null;
          if (updated && A.inquiryIdOf(updated)) putInquiry(updated);
          else refreshInquiry(id);
          ctx.notify("返信を送信しました。");
        },
        focusAfter: () => focusAction(id, "reopen") || el.list,
      });
    }

    function startAction(action, inquiry) {
      const id = A.inquiryIdOf(inquiry);
      if (action === "detail") {
        if (state.expanded.has(id)) state.expanded.delete(id);
        else state.expanded.add(id);
        putInquiry(inquiry);
        focusAction(id, "detail");
        return;
      }
      if (action === "reply") {
        startReply(inquiry);
        return;
      }
      const resolving = action === "resolve";
      ctx.confirmAction({
        title: resolving ? "対応済みにする" : "未対応に戻す",
        text: [
          resolving
            ? "このお問い合わせを「対応済み」にします。対応済みの一覧に移ります。"
            : "このお問い合わせを「未対応」に戻します。未対応の一覧に戻ります。",
        ],
        submitLabel: resolving ? "対応済みにする" : "未対応に戻す",
        keys: [inquiryKey(inquiry)],
        run: async () => {
          setBusy(inquiry, true);
          try {
            return resolving
              ? await api().resolveInquiry(id)
              : await api().reopenInquiry(id);
          } finally {
            setBusy(inquiry, false);
          }
        },
        done(result) {
          const updated =
            result && typeof result === "object" ? result.inquiry : null;
          if (updated && A.inquiryIdOf(updated)) putInquiry(updated);
          else refreshInquiry(id);
          ctx.notify(
            resolving
              ? "お問い合わせを対応済みにしました。"
              : "お問い合わせを未対応に戻しました。",
          );
        },
        focusAfter: () =>
          focusAction(id, resolving ? "reopen" : "resolve") || el.list,
      });
    }

    function onListClick(event) {
      const button = event.target.closest("button[data-action]");
      if (!button || button.disabled) return;
      const inquiry = state.items.get(button.dataset.inquiryId);
      if (!inquiry) return;
      if (button.dataset.action !== "detail" && isBusy(inquiry)) return;
      startAction(button.dataset.action, inquiry);
    }

    // ---- Events ------------------------------------------------------------

    for (const tab of el.tabs) {
      tab.addEventListener("click", () => {
        if (tab.getAttribute("aria-selected") !== "true")
          selectStatus(tab.dataset.inquiryStatus, true);
      });
      tab.addEventListener("keydown", (event) => {
        const index = el.tabs.indexOf(tab);
        const last = el.tabs.length - 1;
        const next = {
          ArrowRight: index === last ? 0 : index + 1,
          ArrowLeft: index === 0 ? last : index - 1,
          Home: 0,
          End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectStatus(el.tabs[next].dataset.inquiryStatus, true);
      });
    }
    el.source.addEventListener("change", () => {
      if (!A.INQUIRY_SOURCES.includes(el.source.value)) return;
      state.source = el.source.value;
      reloadList();
    });
    el.reload.addEventListener("click", reloadList);
    el.more.addEventListener("click", loadMore);
    el.list.addEventListener("click", onListClick);

    return {
      /** The admin view this controls ("inquiries-support" …). */
      view,
      /** Shows the view: its list is read the first time (and after a
       *  failed first read). Other views are ignored. */
      show(shown) {
        if (shown !== view || state.loaded === "ok") return;
        if (state.pager?.loading) return;
        reloadList();
      },
      /** Everything goes on sign-out or when another account signs in. */
      reset() {
        state.generation++;
        state.items.clear();
        state.cards.clear();
        state.expanded.clear();
        state.busy.clear();
        state.drafts.clear();
        state.pager = null;
        state.loaded = null;
        state.status = "open";
        state.source = "all";
        el.list.replaceChildren();
        el.summary.textContent = "";
        setStatus("");
        el.more.hidden = true;
        el.source.value = "all";
        markStatusTab("open", false);
      },
    };
  }

  window.NiarimAdminInquiries = { create };
})();

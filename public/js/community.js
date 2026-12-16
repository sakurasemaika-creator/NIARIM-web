/**
 * Public-only live community views. Same API paths as the production Flutter
 * CommunityApi. No fabricated cards, credentials or local ranking metrics.
 * Like the app, the lists show one side of the plaza at a time (landscape or
 * portrait works, landscape first), and a ranked work shows the place the
 * backend gives it within its side (ties share a place; a work the backend
 * leaves out does not move the others). Without a place, works are numbered
 * in order.
 */
(function () {
  "use strict";
  const modeButtons = [...document.querySelectorAll("[data-community-mode]")];
  const metricButtons = [
    ...document.querySelectorAll("[data-community-metric]"),
  ];
  const periodButtons = [...document.querySelectorAll("[data-community-tab]")];
  const rankingControls = document.querySelector(
    ".community-ranking-controls",
  );
  const periodRow = document.querySelector(".community-tabs--period");
  const sideButtons = [...document.querySelectorAll("[data-community-side]")];
  const gallery = document.querySelector("[data-community-gallery]");
  if (!gallery || !modeButtons.length) return;
  // The app's hierarchy: New / Ranking, then (ranking only) the metric —
  // bookmark count or recommendation count, each with the same periods
  // (daily / weekly / monthly / yearly / all-time). The API view is derived
  // from the three choices.
  let mode = "latest";
  let metric = "bookmarks";
  let period = "daily";
  let current = "latest";
  const SIDE_KEY = "niarim.community.side";
  const sides = ["landscape", "portrait"];
  let side = "landscape";
  try {
    const remembered = window.localStorage.getItem(SIDE_KEY);
    if (sides.includes(remembered)) side = remembered;
  } catch (_) {
    // Storage blocked: start on the landscape side.
  }
  let state = { kind: "loading", works: [] };
  let lastAttemptAt = null;
  let requestCounter = 0;
  let playbackRequest = 0;
  let playbackMessage = null;
  const feedback = document.createElement("p");
  feedback.className = "community-playback-message";
  feedback.setAttribute("role", "status");
  feedback.hidden = true;
  gallery.before(feedback);

  const labels = {
    ja: {
      loading: "公開作品を読み込んでいます。",
      empty:
        "現在表示できる公開作品はありません。NIARIMから作品が投稿されると、ここに表示されます。",
      unavailable:
        "現在、この期間のランキングを取得できません。時間をおいてもう一度お試しください。",
      periodCount: "期間内ブックマーク",
      periodCountReposts: "期間内おすすめ",
      error:
        "作品データを取得できませんでした。時間をおいて再度ご確認ください。",
      hidden: "この作品は非公開になりました。",
      count: "ブックマーク",
      reposts: "おすすめ",
      title: "作品をYouTubeで開く",
      retry: "もう一度読み込む",
      updated: "最終確認",
    },
    en: {
      loading: "Loading published works...",
      empty:
        "No published works to show right now. Works posted from NIARIM will appear here.",
      unavailable:
        "We could not load the ranking for this period. Please try again later.",
      periodCount: "Bookmarks this period",
      periodCountReposts: "Recommendations this period",
      error: "Couldn’t load published works. Please try again later.",
      hidden: "This work is no longer public.",
      count: "Bookmarks",
      reposts: "Recommendations",
      title: "Open on YouTube",
      retry: "Try again",
      updated: "Last checked",
    },
    "zh-Hans": {
      hidden: "该作品已设为私密。",
      periodCount: "本期收藏",
      periodCountReposts: "本期推荐",
      loading: "正在读取公开作品……",
      empty: "目前没有可显示的公开作品。从 NIARIM 投稿的作品会显示在这里。",
      unavailable: "暂时无法加载这段时间的排行，请稍后重试。",
      error: "作品加载失败，请稍后重试。",
      count: "收藏",
      reposts: "推荐",
      title: "在 YouTube 打开",
      retry: "重新加载",
      updated: "上次确认",
    },
    "zh-Hant": {
      hidden: "這部作品已設為私人。",
      periodCount: "本期書籤",
      periodCountReposts: "本期推薦",
      loading: "正在讀取公開作品……",
      empty: "目前沒有可顯示的公開作品。從 NIARIM 投稿的作品會顯示在這裡。",
      unavailable: "暫時無法載入這段時間的排行，請稍後再試。",
      error: "作品載入失敗，請稍後再試。",
      count: "書籤",
      reposts: "推薦",
      title: "在 YouTube 開啟",
      retry: "重新載入",
      updated: "上次確認",
    },
    ko: {
      hidden: "이 작품은 비공개로 전환되었습니다.",
      periodCount: "기간 내 북마크",
      periodCountReposts: "기간 내 추천",
      loading: "공개 작품을 불러오는 중...",
      empty:
        "지금 표시할 공개 작품이 없습니다. NIARIM에서 게시된 작품이 이곳에 표시됩니다.",
      unavailable:
        "현재 이 기간의 순위를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.",
      error: "작품을 불러오지 못했습니다. 나중에 다시 시도하세요.",
      count: "북마크",
      reposts: "추천",
      title: "YouTube에서 열기",
      retry: "다시 불러오기",
      updated: "마지막 확인",
    },
    fr: {
      hidden: "Cette œuvre n’est plus publique.",
      periodCount: "Favoris de la période",
      periodCountReposts: "Recommandations de la période",
      loading: "Chargement des œuvres publiques…",
      empty:
        "Aucune œuvre publique à afficher pour le moment. Les œuvres publiées depuis NIARIM apparaîtront ici.",
      unavailable:
        "Impossible de charger le classement pour cette période. Réessayez plus tard.",
      error: "Impossible de charger les œuvres. Réessayez plus tard.",
      count: "Favoris",
      reposts: "Recommandations",
      title: "Ouvrir sur YouTube",
      retry: "Réessayer",
      updated: "Dernière vérification",
    },
    es: {
      hidden: "Esta obra ya no es pública.",
      periodCount: "Marcadores del período",
      periodCountReposts: "Recomendaciones del período",
      loading: "Cargando obras públicas…",
      empty:
        "No hay obras públicas que mostrar por ahora. Las obras publicadas desde NIARIM aparecerán aquí.",
      unavailable:
        "No se pudo cargar la clasificación de este período. Inténtalo más tarde.",
      error: "No se pudieron cargar las obras. Inténtalo más tarde.",
      count: "Marcadores",
      reposts: "Recomendaciones",
      title: "Abrir en YouTube",
      retry: "Volver a intentarlo",
      updated: "Última comprobación",
    },
  };
  const playbackErrors = {
    ja: "作品を開けませんでした。時間をおいてもう一度お試しください。",
    en: "Could not open this work. Please try again later.",
    "zh-Hans": "无法打开此作品，请稍后重试。",
    "zh-Hant": "無法開啟此作品，請稍後再試。",
    ko: "작품을 열 수 없습니다. 잠시 후 다시 시도해 주세요.",
    fr: "Impossible d’ouvrir cette œuvre. Réessayez plus tard.",
    es: "No se pudo abrir esta obra. Inténtalo más tarde.",
  };
  function copy() {
    const lang = document.documentElement.lang;
    return labels[lang] || labels.ja;
  }
  // The side switch's wording is the app's, in the site dictionary.
  function tr(key) {
    const i18n = window.NIARIM_I18N;
    const value = i18n
      ? i18n.translate(document.documentElement.lang || "ja", key)
      : key;
    return value === key ? "" : value;
  }
  function sideCopy() {
    return side === "portrait"
      ? {
          empty: tr("communityLive.side.emptyPortrait"),
          other: tr("communityLive.side.showLandscape"),
        }
      : {
          empty: tr("communityLive.side.emptyLandscape"),
          other: tr("communityLive.side.showPortrait"),
        };
  }
  function renderFeedback() {
    feedback.hidden = !playbackMessage;
    feedback.textContent =
      playbackMessage === "hidden"
        ? copy().hidden
        : playbackMessage === "error"
          ? playbackErrors[document.documentElement.lang] || playbackErrors.ja
          : "";
  }
  function clear() {
    gallery.replaceChildren();
  }
  function message(kind) {
    const p = document.createElement("p");
    p.className = "community-live-message";
    p.textContent = copy()[kind] || copy().error;
    const sideEmpty = kind === "empty" ? sideCopy() : null;
    if (sideEmpty && sideEmpty.empty) {
      // This side of the list is empty: say so and offer the other side,
      // as the app does.
      p.textContent = sideEmpty.empty;
      if (sideEmpty.other) {
        const actions = document.createElement("span");
        actions.className = "community-live-actions";
        const other = document.createElement("button");
        other.type = "button";
        other.className = "community-retry";
        other.dataset.communityOtherSide = "";
        other.textContent = sideEmpty.other;
        other.addEventListener("click", () => {
          chooseSide(side === "portrait" ? "landscape" : "portrait");
          // The button goes with the message: keep the focus on the switch.
          sideButtons.find((b) => b.dataset.communitySide === side)?.focus();
        });
        actions.append(other);
        p.append(actions);
      }
    }
    if (kind === "error") {
      // No silent dead end: let the visitor retry in place and see when
      // the feed was last attempted, instead of only reloading the page.
      const actions = document.createElement("span");
      actions.className = "community-live-actions";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "community-retry";
      retry.textContent = copy().retry;
      retry.addEventListener("click", () => select(current));
      actions.append(retry);
      if (lastAttemptAt) {
        const updated = document.createElement("span");
        updated.className = "community-live-updated";
        updated.textContent =
          copy().updated +
          " " +
          lastAttemptAt.toLocaleTimeString(
            document.documentElement.lang || "ja",
            { hour: "2-digit", minute: "2-digit" },
          );
        actions.append(updated);
      }
      p.append(actions);
    }
    clear();
    gallery.append(p);
  }
  async function playbackStatus(id) {
    const response = await fetch(
      "/api/community?playbackId=" + encodeURIComponent(id),
      {
        headers: { accept: "application/json" },
        credentials: "omit",
        cache: "no-store",
      },
    );
    if (!response.ok) {
      // Unread, the body keeps the request open.
      response.body?.cancel().catch(() => {});
      throw Error("Playback status " + response.status);
    }
    return (await response.json())?.status;
  }
  function card(work, index, ranked) {
    const hidden = work.isUnavailable === true;
    const a = document.createElement(hidden ? "div" : "a");
    a.className =
      "community-card community-card--live" +
      (hidden ? " community-card--unavailable" : "");
    if (hidden) {
      a.setAttribute("aria-disabled", "true");
    } else {
      a.href = work.youtubeUrl;
      a.setAttribute("aria-label", copy().title + ": " + work.title);
      a.addEventListener("click", async (event) => {
        // Guard privacy even between a ranking fetch and the actual click.
        event.preventDefault();
        const requestAtClick = requestCounter;
        const attempt = ++playbackRequest;
        playbackMessage = null;
        renderFeedback();
        try {
          const status = await playbackStatus(work.workId);
          if (requestAtClick !== requestCounter || attempt !== playbackRequest)
            return;
          if (status === "available") {
            window.location.assign(work.youtubeUrl);
            return;
          }
          if (
            status === "private" ||
            status === "deleted" ||
            status === "unavailable"
          ) {
            playbackMessage = "hidden";
            renderFeedback();
            select(current, { keepFeedback: true });
            return;
          }
        } catch (_) {
          // Fail closed: never open a stale item when status is unknown.
        }
        if (requestAtClick === requestCounter && attempt === playbackRequest) {
          playbackMessage = "error";
          renderFeedback();
        }
      });
    }
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    if (hidden) {
      const fallback = document.createElement("span");
      fallback.className = "community-thumb-fallback";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = "⊘";
      thumb.append(fallback);
    } else {
      const image = document.createElement("img");
      image.loading = "lazy";
      image.decoding = "async";
      image.alt = "";
      image.src = work.thumbnailUrl;
      image.addEventListener(
        "error",
        () => {
          image.remove();
          const fallback = document.createElement("span");
          fallback.className = "community-thumb-fallback";
          fallback.textContent = "✦";
          thumb.append(fallback);
        },
        { once: true },
      );
      thumb.append(image);
    }
    if (ranked) {
      const badge = document.createElement("span");
      badge.className = "rank-badge";
      badge.textContent = String(
        Number.isSafeInteger(work.rankingPlace) && work.rankingPlace > 0
          ? work.rankingPlace
          : index + 1,
      );
      thumb.append(badge);
    }
    const meta = document.createElement("div");
    meta.className = "meta";
    const h = document.createElement("h3");
    h.textContent = hidden ? copy().hidden : work.title;
    meta.append(h);
    if (!hidden) {
      const author = document.createElement("p");
      author.textContent = work.channelName || "NIARIM";
      const counts = document.createElement("div");
      counts.className = "community-counts";
      const formatter = new Intl.NumberFormat(
        document.documentElement.lang || "ja",
      );
      const appendCount = (label, value) => {
        const count = document.createElement("span");
        count.textContent = label + ": " + formatter.format(value);
        counts.append(count);
      };
      appendCount(copy().count, work.bookmarkCount);
      appendCount(copy().reposts, work.repostCount ?? 0);
      const period = /^(reposts-)?(daily|weekly|monthly|yearly)$/.test(current);
      if (period && Number.isSafeInteger(work.periodBookmarkCount)) {
        appendCount(copy().periodCount, work.periodBookmarkCount);
      }
      if (period && Number.isSafeInteger(work.periodRepostCount)) {
        appendCount(copy().periodCountReposts, work.periodRepostCount);
      }
      meta.append(author, counts);
    }
    a.append(thumb, meta);
    return a;
  }
  function render() {
    gallery.setAttribute("aria-busy", String(state.kind === "loading"));
    if (state.kind !== "ready") {
      message(state.kind);
      return;
    }
    clear();
    state.works.forEach((w, i) =>
      gallery.append(card(w, i, current !== "latest")),
    );
    if (!state.works.length) message("empty");
  }
  function select(view, { keepFeedback = false } = {}) {
    current = view;
    // Keep the three choices in step with the view being shown, whichever
    // control (or retry) asked for it.
    if (view === "latest") {
      mode = "latest";
    } else if (view === "reposts" || view.startsWith("reposts-")) {
      mode = "ranking";
      metric = "reposts";
      period = view === "reposts" ? "overall" : view.slice("reposts-".length);
    } else {
      mode = "ranking";
      metric = "bookmarks";
      period = view;
    }
    if (!keepFeedback) {
      playbackMessage = null;
      renderFeedback();
    }
    const mark = (list, value, key) =>
      list.forEach((b) => {
        const pressed = b.dataset[key] === value;
        b.classList.toggle("is-active", pressed);
        b.setAttribute("aria-pressed", String(pressed));
      });
    mark(modeButtons, mode, "communityMode");
    mark(metricButtons, metric, "communityMetric");
    mark(periodButtons, period, "communityTab");
    if (rankingControls) rankingControls.hidden = mode !== "ranking";
    if (periodRow) periodRow.hidden = false;
    sideButtons.forEach((b) => {
      const pressed = b.dataset.communitySide === side;
      b.classList.toggle("is-active", pressed);
      b.setAttribute("aria-pressed", String(pressed));
    });
    const thisRequest = ++requestCounter;
    state = { kind: "loading", works: [] };
    lastAttemptAt = new Date();
    render();
    fetch(
      "/api/community?view=" +
        encodeURIComponent(view) +
        "&side=" +
        encodeURIComponent(side),
      {
        headers: { accept: "application/json" },
        credentials: "omit",
        cache: "no-store",
      },
    )
      .then((res) => {
        if (!res.ok) {
          res.body?.cancel().catch(() => {});
          throw Error("Community API status " + res.status);
        }
        return res.json();
      })
      .then((body) => {
        if (thisRequest !== requestCounter) return;
        if (body.unavailableReason === "BOOKMARK_PERIOD_NOT_IMPLEMENTED") {
          state = { kind: "unavailable", works: [] };
        } else if (Array.isArray(body.works)) {
          state = {
            kind: "ready",
            works: body.works.filter(
              (work) =>
                work &&
                work.isUnavailable !== true &&
                work.isNiarimPublished !== false,
            ),
          };
        } else {
          state = { kind: "error", works: [] };
        }
        render();
      })
      .catch(() => {
        if (thisRequest !== requestCounter) return;
        state = { kind: "error", works: [] };
        render();
      });
  }
  function chooseSide(next) {
    if (!sides.includes(next)) return;
    side = next;
    try {
      window.localStorage.setItem(SIDE_KEY, side);
    } catch (_) {
      // Not remembered; the switch still works on this page.
    }
    select(current);
  }
  const rankingView = (nextMetric, nextPeriod) =>
    nextMetric === "reposts"
      ? nextPeriod === "overall"
        ? "reposts"
        : "reposts-" + nextPeriod
      : nextPeriod;
  modeButtons.forEach((button) =>
    button.addEventListener("click", () =>
      select(
        button.dataset.communityMode === "ranking"
          ? rankingView(metric, period)
          : "latest",
      ),
    ),
  );
  metricButtons.forEach((button) =>
    button.addEventListener("click", () =>
      select(rankingView(button.dataset.communityMetric, period)),
    ),
  );
  periodButtons.forEach((button) =>
    button.addEventListener("click", () =>
      select(rankingView(metric, button.dataset.communityTab)),
    ),
  );
  sideButtons.forEach((button) =>
    button.addEventListener("click", () =>
      chooseSide(button.dataset.communitySide),
    ),
  );
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) select(current);
  });
  document.addEventListener("niarim:langchange", () => {
    render();
    renderFeedback();
  });
  select(current);
})();

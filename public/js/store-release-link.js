/**
 * Store links (Google Play for Android, Microsoft Store for Windows).
 *
 * The HTML already carries each listing URL and a text label ("Get it on
 * Google Play" / "Get it from Microsoft" in the page language), so the links
 * work without JavaScript and for crawlers. Each store's official badge
 * (unaltered, one per language: Google's PNG from
 * https://play.google.com/intl/en_us/badges/ stored as lossless WebP with the
 * same pixels at /assets/badges/google-play/<lang>.webp, and Microsoft's SVG
 * from its badge generator at /assets/badges/microsoft-store/<lang>.svg)
 * takes the label's place only for the languages listed in the matching
 * NIARIM_CONFIG badge-language list, and only once the image has loaded. A
 * badge that is not listed, missing or broken leaves the text link as it is:
 * the link is never hidden, no broken image is shown, and nothing imitates
 * either store's badge.
 *
 * The languages are listed rather than probed so that a badge file that has
 * not been added yet does not cost every visitor a failed request.
 *
 * A link marked data-play-badge-lazy / data-ms-badge-lazy (the footer's, on
 * every page) asks for its badge only when it comes within a screen of the
 * viewport. The badge waits hidden until it has loaded, so loading="lazy"
 * cannot be used: a hidden image is never in view and would never load.
 */
(function () {
  "use strict";

  const STORES = [
    {
      linkSelector: "[data-play-store-link]",
      badgeAttr: "data-play-badge",
      lazyAttr: "data-play-badge-lazy",
      textSelector: ".nr-play-badge-text",
      badgeClass: "nr-play-badge",
      badgeWidth: 646,
      badgeHeight: 250,
      badgeDir: "/assets/badges/google-play/",
      badgeExt: ".webp",
      altKey: "refresh.playBadge.alt",
      langsKey: "GOOGLE_PLAY_BADGE_LANGS",
      configuredUrl() {
        const candidate =
          window.NIARIM_PLAY_STORE_URL || window.NIARIM_CONFIG?.GOOGLE_PLAY_URL;
        if (typeof candidate !== "string" || !candidate) return "";
        try {
          const url = new URL(candidate);
          return url.origin === "https://play.google.com" &&
            url.pathname === "/store/apps/details" &&
            url.searchParams.get("id") === "com.niarim.niarim"
            ? url.href
            : "";
        } catch {
          return "";
        }
      },
    },
    {
      linkSelector: "[data-ms-store-link]",
      badgeAttr: "data-ms-badge",
      lazyAttr: "data-ms-badge-lazy",
      textSelector: ".nr-ms-badge-text",
      badgeClass: "nr-ms-badge",
      badgeWidth: 161,
      badgeHeight: 44,
      badgeDir: "/assets/badges/microsoft-store/",
      badgeExt: ".svg",
      altKey: "refresh.msBadge.alt",
      langsKey: "MICROSOFT_STORE_BADGE_LANGS",
      configuredUrl() {
        const candidate =
          window.NIARIM_MS_STORE_URL ||
          window.NIARIM_CONFIG?.MICROSOFT_STORE_URL;
        if (typeof candidate !== "string" || !candidate) return "";
        try {
          const url = new URL(candidate);
          return url.origin === "https://apps.microsoft.com" &&
            url.pathname === "/detail/9N1M29B6ZLPQ"
            ? url.href
            : "";
        } catch {
          return "";
        }
      },
    },
  ];

  function badgeLangs(store) {
    const langs = window.NIARIM_CONFIG?.[store.langsKey];
    return Array.isArray(langs) ? langs : [];
  }

  function currentLang() {
    return document.documentElement.lang || "ja";
  }

  function translate(lang, key) {
    return window.NIARIM_I18N ? window.NIARIM_I18N.translate(lang, key) : "";
  }

  function showText(entry) {
    if (entry.badge) {
      entry.badge.remove();
      entry.badge = null;
    }
    if (entry.text) entry.text.hidden = false;
  }

  function showBadge(entry) {
    const { store } = entry;
    const lang = currentLang();
    const request = ++entry.request;
    showText(entry);
    if (!badgeLangs(store).includes(lang)) return;

    const badge = document.createElement("img");
    badge.className = store.badgeClass;
    badge.width = store.badgeWidth;
    badge.height = store.badgeHeight;
    badge.decoding = "async";
    badge.alt = translate(lang, store.altKey);
    badge.hidden = true;
    badge.addEventListener("load", () => {
      if (request !== entry.request) return;
      badge.hidden = false;
      if (entry.text) entry.text.hidden = true;
    });
    badge.addEventListener("error", () => {
      if (request !== entry.request) return;
      showText(entry);
    });
    entry.badge = badge;
    entry.link.appendChild(badge);
    badge.src = store.badgeDir + lang + store.badgeExt;
  }

  function init() {
    const entries = [];
    for (const store of STORES) {
      const listing = store.configuredUrl();
      document.querySelectorAll(store.linkSelector).forEach((link) => {
        if (listing) link.href = listing;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.hidden = false;
        if (!link.hasAttribute(store.badgeAttr)) return;
        entries.push({
          store,
          link,
          text: link.querySelector(store.textSelector),
          badge: null,
          request: 0,
          // A lazy badge is not asked for until its link is near the viewport.
          ready: !(
            link.hasAttribute(store.lazyAttr) &&
            typeof window.IntersectionObserver === "function"
          ),
        });
      });
    }
    const waiting = entries.filter((entry) => !entry.ready);
    if (waiting.length) {
      const observer = new window.IntersectionObserver(
        (records) => {
          records.forEach((record) => {
            if (!record.isIntersecting) return;
            const entry = waiting.find((item) => item.link === record.target);
            if (!entry || entry.ready) return;
            entry.ready = true;
            observer.unobserve(entry.link);
            showBadge(entry);
          });
        },
        { rootMargin: "100% 0px" },
      );
      waiting.forEach((entry) => observer.observe(entry.link));
    }
    const showReady = () => {
      entries.forEach((entry) => {
        if (entry.ready) showBadge(entry);
      });
    };
    showReady();
    document.addEventListener("niarim:langchange", showReady);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

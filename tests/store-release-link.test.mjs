import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const read = (path) =>
  readFileSync(new URL("../public/" + path, import.meta.url), "utf8");
const pages = [
  "index.html",
  "404.html",
  ...readdirSync(new URL("../public/", import.meta.url), {
    withFileTypes: true,
  })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(
          new URL(`../public/${entry.name}/index.html`, import.meta.url),
        ),
    )
    .map((entry) => `${entry.name}/index.html`),
];
const home = read("index.html");
const premium = read("premium/index.html");
const script = read("js/store-release-link.js");
const config = read("js/config.js");
const css = read("css/site.css");
const dictionaries = [
  "i18n-dict",
  "i18n-dict-intl",
  "i18n-dict-nav-extra",
  "i18n-dict-refresh-2026",
  "i18n-dict-visitor-copy-goals",
].map((name) => read("js/" + name + ".js"));
const listing =
  "https://play.google.com/store/apps/details?id=com.niarim.niarim";
const msListing = "https://apps.microsoft.com/detail/9N1M29B6ZLPQ";
const langs = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];

function dictionary() {
  const window = {};
  for (const source of dictionaries) runInNewContext(source, { window });
  return (lang, key) => window.NIARIM_I18N_DICT[lang]?.[key];
}
const translate = dictionary();

function storeLinks(html, attr = "data-play-store-link") {
  return Array.from(
    html.matchAll(
      new RegExp(`<a\\b([^>]*\\b${attr}\\b[^>]*)>([\\s\\S]*?)<\\/a\\s*>`, "g"),
    ),
    ([, opening, inner]) => ({ opening, inner }),
  );
}

// A small stand-in for the DOM the script touches. `intersection` stands in
// for IntersectionObserver (none: the browser has none).
function storefront(html, { lang = "ja", badgeLangs, intersection } = {}) {
  const listeners = {};
  const links = [
    ...storeLinks(html),
    ...storeLinks(html, "data-ms-store-link"),
  ].map(({ opening }) => {
    const link = {
      hidden: /\bhidden\b/.test(opening),
      href: opening.match(/\bhref="([^"]+)"/)?.[1],
      target: opening.match(/\btarget="([^"]+)"/)?.[1],
      rel: opening.match(/\brel="([^"]+)"/)?.[1],
      children: [],
      text: { hidden: false },
      hasAttribute: (name) =>
        new RegExp(`(?:^|\\s)${name}(?=[\\s=]|$)`).test(opening),
      querySelector(selector) {
        assert.ok(
          [".nr-play-badge-text", ".nr-ms-badge-text"].includes(selector),
          selector,
        );
        return this.text;
      },
      appendChild(child) {
        child.parent = this;
        this.children.push(child);
      },
    };
    return link;
  });
  const document = {
    readyState: "complete",
    documentElement: { lang },
    createElement(tag) {
      assert.equal(tag, "img");
      return {
        src: "",
        alt: "",
        hidden: false,
        listeners: {},
        parent: null,
        addEventListener(type, listener) {
          this.listeners[type] = listener;
        },
        remove() {
          if (!this.parent) return;
          this.parent.children = this.parent.children.filter((c) => c !== this);
          this.parent = null;
        },
      };
    },
    querySelectorAll(selector) {
      if (selector === "[data-play-store-link]")
        return links.filter((l) => l.hasAttribute("data-play-store-link"));
      if (selector === "[data-ms-store-link]")
        return links.filter((l) => l.hasAttribute("data-ms-store-link"));
      assert.fail(selector);
    },
    addEventListener(type, listener) {
      listeners[type] = listener;
    },
  };
  const window = {};
  runInNewContext(config, { window });
  if (badgeLangs) {
    window.NIARIM_CONFIG.GOOGLE_PLAY_BADGE_LANGS = badgeLangs;
    window.NIARIM_CONFIG.MICROSOFT_STORE_BADGE_LANGS = badgeLangs;
  }
  if (intersection) window.IntersectionObserver = intersection;
  window.NIARIM_I18N = { translate };
  runInNewContext(script, { document, window, URL });
  const badgeOf = (link) => link.children.find((c) => c.className);
  return {
    links,
    badgeOf,
    changeLanguage(next) {
      document.documentElement.lang = next;
      listeners["niarim:langchange"]?.();
    },
  };
}

test("the store links are real, visible links in the HTML", () => {
  // The home page has two in the hero and the premium page one; since the
  // footer carries Google Play on every page, each has one more there.
  assert.equal(storeLinks(home).length, 3);
  assert.equal(storeLinks(premium).length, 2);
  for (const html of [home, premium]) {
    for (const { opening, inner } of storeLinks(html)) {
      assert.doesNotMatch(opening, /\bhidden\b/);
      assert.match(
        opening,
        new RegExp(`\\bhref="${listing.replace(/[?.]/g, "\\$&")}"`),
      );
      assert.match(opening, /\btarget="_blank"/);
      assert.match(opening, /\brel="noopener noreferrer"/);
      assert.match(opening, /\bdata-play-badge\b/);
      // The text label is there for visitors without JavaScript, crawlers and
      // languages without a badge image.
      const label = inner.match(
        /^\s*<span\s+class="nr-play-badge-text"\s+data-i18n="refresh\.playBadge\.alt"\s*>([\s\S]*?)<\/span\s*>\s*$/,
      );
      assert.ok(label, "the link holds only its text label");
      assert.equal(label[1].trim(), translate("ja", "refresh.playBadge.alt"));
    }
  }
  for (const lang of langs) {
    assert.match(translate(lang, "refresh.playBadge.alt"), /Google Play/);
  }
  assert.match(
    config,
    new RegExp(`GOOGLE_PLAY_URL:\\s*"${listing.replace(/[?.]/g, "\\$&")}"`),
  );
  // Microsoft Store sits beside Google Play everywhere the Play badge is.
  assert.equal(storeLinks(home, "data-ms-store-link").length, 3);
  assert.equal(storeLinks(premium, "data-ms-store-link").length, 2);
  for (const html of [home, premium]) {
    for (const { opening, inner } of storeLinks(html, "data-ms-store-link")) {
      assert.doesNotMatch(opening, /\bhidden\b/);
      assert.match(opening, new RegExp(`\\bhref="${msListing}"`));
      assert.match(opening, /\btarget="_blank"/);
      assert.match(opening, /\brel="noopener noreferrer"/);
      assert.match(opening, /\bdata-ms-badge\b/);
      const label = inner.match(
        /<span\s+class="nr-ms-badge-text"\s+data-i18n="refresh\.msBadge\.alt"\s*>([\s\S]*?)<\/span\s*>/,
      );
      assert.ok(label, "the link holds only its text label");
      assert.equal(label[1].trim(), translate("ja", "refresh.msBadge.alt"));
    }
  }
  for (const lang of langs) {
    assert.match(translate(lang, "refresh.msBadge.alt"), /Microsoft/);
  }
  assert.match(config, new RegExp(`MICROSOFT_STORE_URL:\\s*"${msListing}"`));
});

test("every page shows the released state, with no pending copy left", () => {
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(
      html,
      /data-play-release|release\.pending|nav\.releaseInfo/,
      page,
    );
    const header = html.match(/<a\s+class="nav-release"[^>]*>/)?.[0];
    if (header) assert.match(header, /data-i18n="nav\.download"/, page);
  }
  for (const source of dictionaries) {
    assert.doesNotMatch(source, /refresh\.release\.pending\.|nav\.releaseInfo/);
  }
  for (const key of [
    "refresh.hero.storeNote",
    "refresh.playBadge.trademark",
    "refresh.launch.title",
    "refresh.launch.body",
    "refresh.launch.status",
  ]) {
    const element = home.match(
      new RegExp(`<p\\b[^>]*data-i18n="${key.replaceAll(".", "\\.")}"[^>]*>`),
    )?.[0];
    assert.ok(element, key);
    assert.doesNotMatch(element, /\bhidden\b/, key);
    for (const lang of langs)
      assert.ok(translate(lang, key)?.trim(), `${lang} ${key}`);
  }
  assert.match(premium, /data-i18n="refresh\.hero\.storeNote"/);
  for (const lang of langs) {
    assert.match(translate(lang, "refresh.playBadge.trademark"), /Google LLC/);
    assert.match(
      translate(lang, "refresh.playBadge.trademark"),
      /Microsoft Corporation/,
    );
  }
});

test("a language without a listed badge keeps the text link as it is", () => {
  for (const lang of langs) {
    const { links, badgeOf } = storefront(home, { lang, badgeLangs: [] });
    assert.equal(links.length, 6);
    for (const link of links) {
      assert.equal(link.hidden, false);
      assert.equal(
        link.href,
        link.hasAttribute("data-ms-store-link") ? msListing : listing,
      );
      assert.equal(link.target, "_blank");
      assert.equal(link.rel, "noopener noreferrer");
      assert.equal(link.text.hidden, false);
      assert.equal(badgeOf(link), undefined, "no image is requested");
    }
  }
});

test("Google's badge replaces the text only once it has loaded", () => {
  for (const lang of langs) {
    const { links, badgeOf } = storefront(home, { lang, badgeLangs: langs });
    assert.equal(links.length, 6);
    for (const link of links) {
      const badge = badgeOf(link);
      assert.ok(badge);
      const ms = link.hasAttribute("data-ms-store-link");
      assert.equal(badge.className, ms ? "nr-ms-badge" : "nr-play-badge");
      assert.equal(badge.width, ms ? 161 : 646);
      assert.equal(badge.height, ms ? 44 : 250);
      assert.equal(
        badge.src,
        ms
          ? `/assets/badges/microsoft-store/${lang}.svg`
          : `/assets/badges/google-play/${lang}.webp`,
      );
      assert.equal(
        badge.alt,
        translate(lang, ms ? "refresh.msBadge.alt" : "refresh.playBadge.alt"),
      );
      assert.equal(badge.hidden, true);
      assert.equal(link.text.hidden, false);
      badge.listeners.load();
      assert.equal(badge.hidden, false);
      assert.equal(link.text.hidden, true);
      assert.equal(link.hidden, false);
    }
  }
});

test("a missing badge image keeps the visible text link, never a broken image", () => {
  const { links, badgeOf } = storefront(premium, { badgeLangs: ["ja"] });
  for (const link of links) {
    const badge = badgeOf(link);
    badge.listeners.error();
    assert.equal(badgeOf(link), undefined);
    assert.equal(link.text.hidden, false);
    assert.equal(link.hidden, false);
    assert.equal(
      link.href,
      link.hasAttribute("data-ms-store-link") ? msListing : listing,
    );
  }
});

test("changing the language swaps the badge and ignores the old image", () => {
  const view = storefront(home, { badgeLangs: ["ja", "fr"] });
  const [link] = view.links;
  const japanese = view.badgeOf(link);
  view.changeLanguage("fr");
  const french = view.badgeOf(link);
  assert.notEqual(french, japanese);
  assert.equal(french.src, "/assets/badges/google-play/fr.webp");
  assert.equal(french.alt, translate("fr", "refresh.playBadge.alt"));
  japanese.listeners.load();
  assert.equal(link.text.hidden, false, "a stale image does not hide the text");
  french.listeners.load();
  assert.equal(link.text.hidden, true);
  view.changeLanguage("ko");
  assert.equal(view.badgeOf(link), undefined, "no Korean badge is listed");
  assert.equal(link.text.hidden, false);
});

test("every page's footer has the store link, its badge asked for near the viewport", () => {
  const footers = pages.filter((page) =>
    read(page).includes('class="site-footer"'),
  );
  // 14 pages plus /tokushoho/ (the legal notice every footer links to).
  assert.equal(footers.length, 15);
  for (const page of footers) {
    const footer = read(page).match(
      /<footer class="site-footer">[\s\S]*?<\/footer>/,
    )[0];
    const links = storeLinks(footer);
    assert.equal(links.length, 1, page);
    assert.match(links[0].opening, /\bdata-play-badge\b/, page);
    assert.match(links[0].opening, /\bdata-play-badge-lazy\b/, page);
    const msLinks = storeLinks(footer, "data-ms-store-link");
    assert.equal(msLinks.length, 1, page);
    assert.match(msLinks[0].opening, /\bdata-ms-badge\b/, page);
    assert.match(msLinks[0].opening, /\bdata-ms-badge-lazy\b/, page);
    assert.match(
      msLinks[0].opening,
      new RegExp(`\\bhref="${msListing}"`),
      page,
    );
    assert.match(
      read(page),
      /<script\b[^>]*src="\/js\/store-release-link\.js/,
      page,
    );
    // The badge's legal attribution goes with it.
    assert.match(footer, /data-i18n="refresh\.playBadge\.trademark"/, page);
  }

  const observed = [];
  let reveal;
  class Intersection {
    constructor(callback) {
      reveal = (target) => callback([{ target, isIntersecting: true }], this);
    }
    observe(target) {
      observed.push(target);
    }
    unobserve(target) {
      observed.splice(observed.indexOf(target), 1);
    }
  }
  const { links, badgeOf, changeLanguage } = storefront(home, {
    badgeLangs: langs,
    intersection: Intersection,
  });
  const [hero, download, footer, msHero, msDownload, msFooter] = links;
  assert.ok(badgeOf(hero), "the page's own links ask for the badge at once");
  assert.ok(badgeOf(download));
  assert.ok(badgeOf(msHero));
  assert.ok(badgeOf(msDownload));
  assert.deepEqual(observed, [footer, msFooter]);
  assert.equal(badgeOf(footer), undefined, "nothing is asked for yet");
  assert.equal(badgeOf(msFooter), undefined);
  changeLanguage("fr");
  assert.equal(badgeOf(footer), undefined, "nor after a language change");
  assert.equal(badgeOf(msFooter), undefined);
  assert.equal(footer.text.hidden, false);
  reveal(footer);
  reveal(msFooter);
  assert.deepEqual(observed, []);
  assert.equal(badgeOf(msFooter).src, "/assets/badges/microsoft-store/fr.svg");
  const badge = badgeOf(footer);
  assert.equal(badge.src, "/assets/badges/google-play/fr.webp");
  badge.listeners.load();
  assert.equal(footer.text.hidden, true);
});

test("the store link is Google's badge or a plain site button, not an imitation", () => {
  for (const html of [home, premium]) {
    assert.doesNotMatch(html, /nr-play-mark|▶/);
    for (const { inner } of [
      ...storeLinks(html),
      ...storeLinks(html, "data-ms-store-link"),
    ]) {
      assert.doesNotMatch(inner, /<(?:img|svg|use|picture)\b/);
    }
  }
  assert.doesNotMatch(css, /nr-play-badge-text[^{]*::(?:before|after)/);
  // The rule for the label itself, not the footer's narrower override.
  const rule = css.match(
    /(?:^|\n)\.nr-play-badge-text,\n\.nr-ms-badge-text\s*\{([^}]*)\}/,
  )?.[1];
  assert.ok(rule, "the text label is styled");
  assert.match(rule, /background:\s*var\(--pencil-ink\)/);
  assert.match(rule, /color:\s*var\(--color-white\)/);
  assert.ok(Number(rule.match(/min-height:\s*(\d+)px/)?.[1]) >= 48);
  assert.match(
    css,
    /\.nr-play-badge-link \[hidden\],\n\.nr-ms-badge-link \[hidden\]\s*\{\s*display:\s*none !important;/,
  );
});

test("every language has Google's official badge, unaltered and listed", () => {
  const window = {};
  runInNewContext(config, { window });
  assert.deepEqual(
    [...window.NIARIM_CONFIG.GOOGLE_PLAY_BADGE_LANGS].sort(),
    [...langs].sort(),
  );
  for (const lang of langs) {
    const file = new URL(
      `../public/assets/badges/google-play/${lang}.png`,
      import.meta.url,
    );
    assert.ok(existsSync(file), `${lang}.png`);
    const png = readFileSync(file);
    assert.equal(
      png.subarray(0, 8).toString("hex"),
      "89504e470d0a1a0a",
      `${lang}.png is a PNG`,
    );
    // Google ships every badge at 646 x 250; the page reserves that size.
    assert.equal(png.readUInt32BE(16), 646, `${lang}.png width`);
    assert.equal(png.readUInt32BE(20), 250, `${lang}.png height`);

    // The page shows the same badge as lossless WebP (VP8L, with alpha):
    // the PNG's pixels exactly, in fewer bytes.
    const webpFile = new URL(
      `../public/assets/badges/google-play/${lang}.webp`,
      import.meta.url,
    );
    assert.ok(existsSync(webpFile), `${lang}.webp`);
    const webp = readFileSync(webpFile);
    assert.equal(webp.subarray(0, 4).toString("latin1"), "RIFF");
    assert.equal(webp.subarray(8, 16).toString("latin1"), "WEBPVP8L");
    assert.equal(webp[20], 0x2f, `${lang}.webp VP8L signature`);
    const bits = webp.readUInt32LE(21);
    assert.equal((bits & 0x3fff) + 1, 646, `${lang}.webp width`);
    assert.equal(((bits >>> 14) & 0x3fff) + 1, 250, `${lang}.webp height`);
    assert.ok(webp.length < png.length, `${lang}.webp is smaller`);
  }
});

test("every language has Microsoft's official badge, unaltered and listed", () => {
  const window = {};
  runInNewContext(config, { window });
  assert.deepEqual(
    [...window.NIARIM_CONFIG.MICROSOFT_STORE_BADGE_LANGS].sort(),
    [...langs].sort(),
  );
  for (const lang of langs) {
    const file = new URL(
      `../public/assets/badges/microsoft-store/${lang}.svg`,
      import.meta.url,
    );
    assert.ok(existsSync(file), `${lang}.svg`);
    const svg = readFileSync(file, "utf8");
    // Microsoft's badge generator ships every badge at 161 x 44.
    assert.match(
      svg,
      /<svg width="161" height="44" viewBox="0 0 161 44"/,
      lang,
    );
  }
});

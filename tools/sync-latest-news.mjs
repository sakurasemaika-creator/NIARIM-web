/**
 * Writes the home page's one-line "latest news" strip from the news on /news/.
 *
 * /news/ (public/news/index.html) is where news is published. Each item is an
 * <article class="news-item" id="…"> in its .news-list with
 *   <time datetime="YYYY-MM-DD">YYYY.MM.DD</time>
 *   <h2 data-i18n="news.<name>.title">Japanese title</h2>
 * and its title in the seven languages under that key (i18n-dict.js for ja
 * and en, i18n-dict-intl.js for the others, beside newsPage.*). The home page
 * shows the newest item (by datetime) between the latest-news markers in
 * public/index.html: its date and title, linked to /news/#<id>, and a link to
 * the list. With no news, the strip stays in the page with the hidden
 * attribute, so nothing shows and nothing moves.
 *
 * The strip is plain HTML: no request, no script, and it is laid out with the
 * rest of the page (no layout shift). The Worker translates it like any other
 * data-i18n text. After adding news to /news/, run
 *   node tools/sync-latest-news.mjs          writes public/index.html
 *   node tools/sync-latest-news.mjs --check  fails when the home page is behind
 * (tests/latest-news.test.mjs runs the check), then measure the fonts for the
 * new title (tools/measure-page-font-chars.mjs, tools/build-locale-fonts.py).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
export const HOME_FILE = path.join(root, "public", "index.html");
export const NEWS_FILE = path.join(root, "public", "news", "index.html");
export const LANGS = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
// The dictionaries the home page loads its news titles from.
const TITLE_DICTIONARIES = ["i18n-dict.js", "i18n-dict-intl.js"];

const START = "<!-- latest-news:start";
const END = "<!-- latest-news:end -->";
const START_COMMENT =
  "<!-- latest-news:start (written by tools/sync-latest-news.mjs from the news on /news/; do not edit by hand) -->";

const text = (html) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** The news items on /news/, in the order of the page. */
export function newsItems(newsHtml) {
  // The page's notes (one shows how to write an item) are not items.
  const list = newsHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .match(
      /<div\b[^>]*\bclass="[^"]*\bnews-list\b[^"]*"[^>]*>([\s\S]*?)<\/main>/,
    );
  if (!list) throw new Error("public/news/index.html has no .news-list");
  return Array.from(
    list[1].matchAll(
      /<article\b([^>]*\bclass="[^"]*\bnews-item\b[^"]*"[^>]*)>([\s\S]*?)<\/article\s*>/g,
    ),
    ([, attributes, inner]) => {
      const id = attributes.match(/\bid="([^"]+)"/)?.[1];
      const time = inner.match(
        /<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"[^>]*>([\s\S]*?)<\/time\s*>/,
      );
      const title = inner.match(
        /<h2\b[^>]*\bdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/h2\s*>/,
      );
      if (!id || !time || !title) {
        throw new Error(
          "Each .news-item on /news/ needs an id, <time datetime> and an <h2 data-i18n>: " +
            text(inner).slice(0, 60),
        );
      }
      return {
        id,
        datetime: time[1],
        date: text(time[2]),
        titleKey: title[1],
        title: text(title[2]),
      };
    },
  );
}

/** The newest item (the first of the page when two share a date), or null. */
export function latestNewsItem(newsHtml) {
  let latest = null;
  for (const item of newsItems(newsHtml)) {
    if (!latest || item.datetime > latest.datetime) latest = item;
  }
  return latest;
}

/** The strip's markup for an item, or the hidden strip for null. */
export function latestNewsStrip(item) {
  const label =
    '<span class="nr-latest-news-label" data-i18n="home.latestNews.label">最新のお知らせ</span>';
  const all =
    '<a class="nr-latest-news-all" href="/news/" data-i18n="home.latestNews.all">お知らせ一覧</a>';
  if (!item) {
    return `<div class="nr-wrap nr-latest-news" data-latest-news hidden>${label}${all}</div>`;
  }
  const link =
    `<a class="nr-latest-news-item" href="/news/#${item.id}">` +
    `<time datetime="${item.datetime}">${item.date}</time>` +
    `<span class="nr-latest-news-title" data-i18n="${item.titleKey}">${item.title}</span></a>`;
  return `<div class="nr-wrap nr-latest-news" data-latest-news>${label}${link}${all}</div>`;
}

function region(homeHtml) {
  const start = homeHtml.indexOf(START);
  const end = homeHtml.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("public/index.html has no latest-news markers");
  }
  return { start, end: end + END.length };
}

/** The home page with the strip for item (unformatted). */
export function withLatestNews(homeHtml, item) {
  const { start, end } = region(homeHtml);
  return (
    homeHtml.slice(0, start) +
    `${START_COMMENT}\n${latestNewsStrip(item)}\n${END}` +
    homeHtml.slice(end)
  );
}

// Markup compared without the whitespace a formatter adds or moves.
const normalized = (html) =>
  html
    .replace(/\s+/g, " ")
    .replace(/\s*([<>])\s*/g, "$1")
    .trim();

/** The strip as the home page has it now, for comparison. */
export function currentStrip(homeHtml) {
  const { start, end } = region(homeHtml);
  return normalized(
    homeHtml
      .slice(start, end)
      .replace(/<!--[\s\S]*?-->/g, "")
      .trim(),
  );
}

export function expectedStrip(item) {
  return normalized(latestNewsStrip(item));
}

/** The title key must have a title in every language the site has. */
export function missingTitleLanguages(item, jsDir) {
  if (!item) return [];
  const window = {};
  for (const file of TITLE_DICTIONARIES) {
    vm.runInNewContext(fs.readFileSync(path.join(jsDir, file), "utf8"), {
      window,
    });
  }
  const dictionary = window.NIARIM_I18N_DICT || {};
  return LANGS.filter(
    (lang) => !String(dictionary[lang]?.[item.titleKey] || "").trim(),
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes("--check");
  const homeHtml = fs.readFileSync(HOME_FILE, "utf8");
  const item = latestNewsItem(fs.readFileSync(NEWS_FILE, "utf8"));
  const missing = missingTitleLanguages(item, path.join(root, "public", "js"));
  if (missing.length) {
    console.error(
      `${item.titleKey} has no title in: ${missing.join(", ")} (i18n-dict.js / i18n-dict-intl.js).`,
    );
    process.exit(1);
  }
  if (check) {
    if (currentStrip(homeHtml) !== expectedStrip(item)) {
      console.error(
        "The home page's latest-news strip is behind /news/. Run: node tools/sync-latest-news.mjs",
      );
      process.exit(1);
    }
    console.log(
      item
        ? `The home page shows ${item.datetime} ${item.title}.`
        : "No news on /news/: the strip is hidden.",
    );
  } else {
    const { default: prettier } = await import("prettier");
    const next = await prettier.format(withLatestNews(homeHtml, item), {
      ...(await prettier.resolveConfig(HOME_FILE)),
      filepath: HOME_FILE,
    });
    if (next !== homeHtml) fs.writeFileSync(HOME_FILE, next, "utf8");
    console.log(
      item
        ? `Wrote the strip for ${item.datetime} ${item.title}.`
        : "No news on /news/: wrote the hidden strip.",
    );
  }
}

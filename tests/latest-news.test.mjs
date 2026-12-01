import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import {
  currentStrip,
  expectedStrip,
  latestNewsItem,
  latestNewsStrip,
  missingTitleLanguages,
  newsItems,
  withLatestNews,
} from "../tools/sync-latest-news.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(path.join(root, "public", file), "utf8");
const home = read("index.html");
const news = read("news/index.html");
const langs = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];

const fixture = (items) =>
  `<main><div class="news-list reveal">
  <!-- <article class="news-item" id="news-note"> is how an item starts. -->
  ${items}
  </div></main>`;
const item = (id, date, key, title) =>
  `<article class="news-item" id="${id}">
    <time datetime="${date}">${date.replaceAll("-", ".")}</time>
    <h2 data-i18n="${key}">${title}</h2>
  </article>`;

test("the home page shows the newest news on /news/, or hides the strip", () => {
  const latest = latestNewsItem(news);
  assert.equal(
    currentStrip(home),
    expectedStrip(latest),
    "run node tools/sync-latest-news.mjs after changing /news/",
  );
  assert.deepEqual(
    missingTitleLanguages(latest, path.join(root, "public/js")),
    [],
  );
  const strip = home.match(/<div\b[^>]*\bdata-latest-news\b[^>]*>/)?.[0];
  assert.ok(strip, "the strip is in the home page");
  assert.equal(/\bhidden\b/.test(strip), latest === null);
});

test("the strip sits between the hero and the frame strip", () => {
  const grid = home.indexOf('class="nr-wrap nr-hero-grid"');
  const strip = home.indexOf("data-latest-news");
  const frames = home.indexOf('class="nr-wrap nr-frames"');
  assert.ok(grid !== -1 && grid < strip && strip < frames);
});

test("the newest item is chosen by its date and linked to its place on /news/", () => {
  const html = fixture(
    item("news-b", "2026-12-05", "news.b.title", "B") +
      item("news-a", "2027-01-10", "news.a.title", "A &amp; <br />A") +
      item("news-c", "2027-01-10", "news.c.title", "C"),
  );
  assert.deepEqual(
    newsItems(html).map((entry) => entry.id),
    ["news-b", "news-a", "news-c"],
    "the note in the comment is not an item",
  );
  const latest = latestNewsItem(html);
  assert.equal(latest.id, "news-a", "the first of two on the same date");
  const markup = latestNewsStrip(latest);
  assert.doesNotMatch(markup, /\bhidden\b/);
  assert.match(
    markup,
    /<a class="nr-latest-news-item" href="\/news\/#news-a">/,
  );
  assert.match(markup, /<time datetime="2027-01-10">2027\.01\.10<\/time>/);
  assert.match(
    markup,
    /<span class="nr-latest-news-title" data-i18n="news\.a\.title">A &amp; A<\/span>/,
  );
  assert.match(markup, /href="\/news\/" data-i18n="home\.latestNews\.all"/);
  assert.equal(
    currentStrip(withLatestNews(home, latest)),
    expectedStrip(latest),
  );
});

test("with no news the strip is hidden and has no item", () => {
  const markup = latestNewsStrip(latestNewsItem(fixture("")));
  assert.match(markup, /data-latest-news hidden>/);
  assert.doesNotMatch(markup, /nr-latest-news-item/);
});

test("an item without an id, a date or a translated title is refused", () => {
  assert.throws(() =>
    newsItems(fixture('<article class="news-item"><h2>x</h2></article>')),
  );
  assert.deepEqual(
    missingTitleLanguages(
      { titleKey: "news.notInTheDictionaries.title" },
      path.join(root, "public/js"),
    ),
    langs,
  );
});

test("the strip's label and list link read in every language", () => {
  const window = {};
  for (const file of ["i18n-dict", "i18n-dict-intl", "i18n-dict-nav-extra"]) {
    runInNewContext(read(`js/${file}.js`), { window });
  }
  for (const lang of langs) {
    for (const key of ["home.latestNews.label", "home.latestNews.all"]) {
      assert.ok(window.NIARIM_I18N_DICT[lang]?.[key]?.trim(), `${lang} ${key}`);
    }
  }
});

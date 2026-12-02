import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// The not-found page and the account deletion page are written in Japanese
// and were translated only in the browser: English, French and Spanish
// visitors saw the Japanese text first and downloaded the Japanese font
// subsets (about 500KB) for it, and every visitor ran the source scripts with
// every dictionary. The Worker now serves them in the visitor's language with
// the page's bundle, like the other pages, without the SEO markup.
const root = path.resolve(import.meta.dirname, "..");
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8");
const langs = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const templates = {
  404: ["public", "404.html"],
  "account-deletion": ["public", "account-deletion", "index.html"],
};

test("the standalone pages have translations, a bundle and a title", async () => {
  execFileSync(process.execPath, ["tools/generate-seo-i18n.mjs"], {
    cwd: root,
    stdio: "ignore",
  });
  const { PAGE_TRANSLATIONS, STANDALONE_PAGES, SEO_I18N } = await import(
    path.join(root, "src", "generated", "seo-i18n.js")
  );
  for (const [page, file] of Object.entries(templates)) {
    const html = read(...file);
    const keys = [
      ...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g),
      ...html.matchAll(/data-i18n-attr="[^":]+:([^"]+)"/g),
    ].map((match) => match[1]);
    assert.ok(keys.length > 5, `${page}: ${keys.length} keys`);
    const { titleKey } = STANDALONE_PAGES[page];
    assert.ok(html.includes(`data-i18n-title="${titleKey}"`), page);
    for (const lang of langs) {
      const table = PAGE_TRANSLATIONS[page][lang];
      for (const key of keys) assert.ok(table[key], `${page} ${lang} ${key}`);
      assert.ok(table[titleKey], `${page} ${lang} title`);
      if (lang !== "ja")
        assert.notEqual(
          table[titleKey],
          PAGE_TRANSLATIONS[page].ja[titleKey],
          `${page} ${lang} title is Japanese`,
        );
      assert.ok(
        fs.existsSync(
          path.join(
            root,
            "public",
            "js",
            "generated",
            `i18n-${page}.${lang}.js`,
          ),
        ),
        `${page} ${lang} bundle`,
      );
    }
    // Not an SEO page: no title or description of its own in the SEO table.
    assert.equal(SEO_I18N.ja[`meta.${page}.description`], undefined);
  }
});

test("the Worker rewrites them, including every unknown path's 404", () => {
  const worker = read("src", "index.js");
  for (const route of ["/404", "/404.html", "/account-deletion/"])
    assert.ok(worker.includes(`["${route}", `), route);
  assert.match(worker, /response\.status === 404\) page = "404"/);
  assert.match(
    worker,
    /rewriteStandaloneHtml\(assetResponse, standaloneInfo\)/,
  );
  // The visitor's language decides the fonts: the Latin languages get the
  // attribute that keeps the Japanese subsets out of the font stack.
  const standalone = worker.slice(
    worker.indexOf("function rewriteStandaloneHtml"),
  );
  assert.match(standalone, /setAttribute\("data-latin-only", ""\)/);
  assert.match(standalone, /comment\.remove\(\)/);
});

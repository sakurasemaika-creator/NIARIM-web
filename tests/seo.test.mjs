import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_LANG,
  localizedUrl,
  SEO_PAGE_IMAGES,
  SEO_PAGE_PATHS,
  SITEMAP_LASTMOD,
  sitemapXml,
} from "../src/seo.js";

const origin = "https://niarim.miranima-studio.com";
const languages = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];

test("the child-safety standards page is included in public SEO routes", () => {
  assert.ok(SEO_PAGE_PATHS.includes("/child-safety/"));
  assert.equal(
    localizedUrl(origin, "/child-safety/", "en"),
    `${origin}/child-safety/`,
  );
  assert.equal(
    localizedUrl(origin, "/child-safety/", "ja"),
    `${origin}/child-safety/?lang=ja`,
  );
});

test("the default English page uses the parameter-free canonical URL", () => {
  assert.equal(DEFAULT_LANG, "en");
  assert.equal(localizedUrl(origin, "/", DEFAULT_LANG), `${origin}/`);
  assert.equal(
    localizedUrl(origin, "/premium/", DEFAULT_LANG),
    `${origin}/premium/`,
  );
});

test("non-default language URLs retain an explicit language parameter", () => {
  assert.equal(localizedUrl(origin, "/faq/", "fr"), `${origin}/faq/?lang=fr`);
  assert.equal(
    localizedUrl(origin, "/font-licenses/", "zh-Hant"),
    `${origin}/font-licenses/?lang=zh-Hant`,
  );
});

test("every sitemap language group uses the same URL for English and x-default", () => {
  const sitemap = sitemapXml(origin, languages);
  assert.equal(
    (sitemap.match(/<url>/g) || []).length,
    SEO_PAGE_PATHS.length * languages.length,
  );
  assert.ok(!sitemap.includes("?lang=en"));

  for (const pathname of SEO_PAGE_PATHS) {
    const defaultUrl = localizedUrl(origin, pathname, DEFAULT_LANG);
    assert.ok(
      sitemap.includes(
        `<xhtml:link rel="alternate" hreflang="en" href="${defaultUrl}" />`,
      ),
      `missing English alternate for ${pathname}`,
    );
    assert.ok(
      sitemap.includes(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`,
      ),
      `x-default does not match English for ${pathname}`,
    );
    assert.ok(
      sitemap.includes(`<loc>${defaultUrl}</loc>`),
      `missing default-language location for ${pathname}`,
    );
  }
});

test("every sitemap entry carries the last modification date", () => {
  const sitemap = sitemapXml(origin, languages);
  assert.match(SITEMAP_LASTMOD, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(
    (
      sitemap.match(new RegExp(`<lastmod>${SITEMAP_LASTMOD}</lastmod>`, "g")) ||
      []
    ).length,
    SEO_PAGE_PATHS.length * languages.length,
  );
});

test("the sitemap carries image entries for pages with artwork", () => {
  const sitemap = sitemapXml(origin, languages);
  assert.ok(
    sitemap.includes(
      'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
    ),
  );
  const expected = Object.values(SEO_PAGE_IMAGES).reduce(
    (sum, images) => sum + images.length,
    0,
  );
  assert.equal(
    (sitemap.match(/<image:image>/g) || []).length,
    expected * languages.length,
  );
  assert.ok(
    sitemap.includes(
      `<image:loc>${origin}/assets/images/app-captures/timeline.webp</image:loc>`,
    ),
  );
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE_TRANSLATIONS, SEO_LANGS } from "../src/generated/seo-i18n.js";
import { escapeXml, SEO_PAGE_PATHS } from "../src/seo.js";

const fontCss = readFileSync(
  new URL("../public/css/site.css", import.meta.url),
  "utf8",
);
// The Latin faces swap in (with metric-matched stand-ins while they load),
// so a first visit never keeps a system face for the page.
assert.match(fontCss, /font-family:\s*"HakkouMincho";\s*font-display:\s*swap;/);
assert.match(fontCss, /font-family:\s*"Kuramubon";\s*font-display:\s*swap;/);
assert.match(
  fontCss,
  /font-family:\s*"HakkouMinchoCJK";\s*font-display:\s*swap;/,
);
const base = String(
  process.env.NIARIM_WORKER_ORIGIN || "http://127.0.0.1:8790",
).replace(/\/$/, "");
const siteOrigin = String(process.env.NIARIM_SITE_ORIGIN || base).replace(
  /\/$/,
  "",
);

async function fetchText(pathname, headers) {
  const response = await fetch(`${base}${pathname}`, { headers });
  const text = await response.text();
  assert.equal(response.status, 200, `${pathname}: expected HTTP 200`);
  return { response, text };
}

function attr(html, pattern, label) {
  const match = html.match(pattern);
  assert.ok(match, `missing ${label}`);
  return match[1];
}
function decodeHtmlAttribute(value) {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&#x0*27;|&apos;/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

for (const testCase of [
  { path: "/", lang: "en", canonical: "/" },
  {
    // A parameter-free URL is the English page: a visitor whose
    // Accept-Language asks for Japanese is sent to the explicit
    // Japanese URL instead of being served Japanese from "/".
    path: "/",
    redirect: "/?lang=ja",
    headers: { "Accept-Language": "ja-JP,ja;q=0.9,en;q=0.8" },
  },
  {
    path: "/index.html?lang=en",
    lang: "en",
    canonical: "/",
    headers: { "Accept-Language": "ja-JP", Cookie: "niarim_lang=ja" },
  },
  {
    path: "/?lang=de",
    lang: "en",
    canonical: "/",
    headers: { "Accept-Language": "de-DE,ja;q=0" },
  },
  {
    path: "/opals/",
    redirect: "/opals/?lang=ja",
    headers: { "Accept-Language": "en;q=0.3, ja-JP ;q=0.9" },
  },
  {
    path: "/opals/?lang=de",
    redirect: "/opals/?lang=fr",
    headers: { "Accept-Language": "de-DE,fr-FR;q=0.8,en;q=0.6" },
  },
  {
    path: "/opals/",
    redirect: "/opals/?lang=zh-Hant",
    headers: { "Accept-Language": "zh-TW" },
  },
  {
    path: "/opals/",
    redirect: "/opals/?lang=ko",
    headers: { Cookie: "niarim_lang=ko" },
  },
  {
    path: "/opals/",
    lang: "en",
    canonical: "/opals/",
    headers: { "Accept-Language": "ja-JP", Cookie: "other=1; niarim_lang=en" },
  },
  { path: "/?lang=ja", lang: "ja", canonical: "/?lang=ja" },
  {
    path: "/font-licenses/?lang=es",
    lang: "es",
    canonical: "/font-licenses/?lang=es",
  },
  {
    path: "/features/index.html?lang=fr",
    lang: "fr",
    canonical: "/features/?lang=fr",
  },
  {
    path: "/features/?lang=zh-Hant",
    lang: "zh-Hant",
    canonical: "/features/?lang=zh-Hant",
  },
]) {
  if (testCase.redirect) {
    const response = await fetch(`${base}${testCase.path}`, {
      headers: testCase.headers,
      redirect: "manual",
    });
    assert.equal(response.status, 302, `${testCase.path}: language redirect`);
    assert.equal(
      response.headers.get("location"),
      testCase.redirect,
      `${testCase.path}: language redirect target`,
    );
    assert.match(response.headers.get("vary"), /accept-language/i);
    assert.match(response.headers.get("cache-control"), /private.*no-store/i);
    continue;
  }
  const { response, text } = await fetchText(testCase.path, testCase.headers);
  assert.equal(
    response.headers.get("content-language"),
    testCase.lang,
    `${testCase.path}: Content-Language`,
  );
  assert.match(
    text,
    new RegExp(`<html[^>]*data-niarim-locale="${testCase.lang}"`),
  );
  assert.equal(response.headers.get("etag"), null);
  if (
    !SEO_LANGS.includes(new URL(testCase.path, base).searchParams.get("lang"))
  ) {
    assert.match(response.headers.get("vary"), /accept-language/i);
    assert.match(response.headers.get("vary"), /cookie/i);
    assert.match(response.headers.get("cache-control"), /private.*no-store/i);
  }
  assert.equal(
    attr(text, /<html[^>]*\blang="([^"]+)"/i, "html lang"),
    testCase.lang,
    `${testCase.path}: html lang`,
  );

  const canonical = attr(
    text,
    /<link\s+rel="canonical"\s+href="([^"]+)"/i,
    "canonical",
  );
  assert.equal(canonical, `${siteOrigin}${testCase.canonical}`);
  assert.ok(
    !canonical.includes("index.html"),
    `${testCase.path}: canonical must not expose index.html`,
  );
  assert.ok(
    !canonical.includes("niarim.example.com"),
    `${testCase.path}: canonical must not expose placeholder origin`,
  );

  const ogUrl = attr(
    text,
    /<meta\s+property="og:url"\s+content="([^"]+)"/i,
    "og:url",
  );
  assert.equal(
    ogUrl,
    canonical,
    `${testCase.path}: og:url must match canonical`,
  );

  const alternates = [
    ...text.matchAll(
      /<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi,
    ),
  ];
  assert.equal(
    alternates.length,
    8,
    `${testCase.path}: expected 7 languages plus x-default`,
  );
  for (const [, hreflang, href] of alternates) {
    assert.ok(
      !href.includes("index.html"),
      `${testCase.path}: ${hreflang} alternate exposes index.html`,
    );
    assert.ok(
      href.startsWith(siteOrigin),
      `${testCase.path}: ${hreflang} alternate uses wrong origin`,
    );
  }

  assert.match(
    text,
    /<script\s+type="application\/ld\+json">/i,
    `${testCase.path}: JSON-LD missing`,
  );
  assert.match(
    text,
    /<meta\s+name="robots"\s+content="[^"]*max-image-preview:large/i,
    `${testCase.path}: enhanced robots metadata missing`,
  );
}

for (const path of ["/coins", "/coins/", "/coins/index.html"]) {
  for (const lang of SEO_LANGS) {
    const retiredPage = await fetch(`${base}${path}?lang=${lang}`, {
      redirect: "manual",
    });
    assert.equal(retiredPage.status, 308);
    assert.equal(
      retiredPage.headers.get("location"),
      `${base}/opals/?lang=${lang}`,
    );
  }
}

for (const lang of SEO_LANGS) {
  const { text } = await fetchText(`/help/?lang=${lang}`);
  assert.match(text, new RegExp(`<html[^>]+data-help-locale="${lang}"`));
  const topics = JSON.parse(
    readFileSync(
      new URL(`../public/js/help-topics/${lang}.json`, import.meta.url),
      "utf8",
    ),
  );
  for (const key of ["help.entry0.title", "help.entry80.desc"]) {
    assert.ok(
      text.includes(`data-i18n="${key}">${escapeXml(topics[key])}`),
      `${lang}: ${key} must be translated before scripts run`,
    );
  }
}

const robots = await fetchText("/robots.txt");
assert.match(
  robots.text,
  new RegExp(
    `Sitemap: ${siteOrigin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/sitemap\\.xml`,
  ),
);
assert.match(robots.text, /Disallow: \/api\//);

const sitemap = await fetchText("/sitemap.xml");
assert.ok(
  !sitemap.text.includes("index.html"),
  "sitemap must not expose index.html URLs",
);
assert.ok(sitemap.text.includes(`${siteOrigin}/opals/?lang=ja`));
assert.ok(!sitemap.text.includes("/coins/"));
assert.ok(
  !sitemap.text.includes("niarim.example.com"),
  "sitemap must not expose placeholder origin",
);
assert.ok(
  sitemap.text.includes(`${siteOrigin}/features/?lang=fr`),
  "sitemap missing localized feature URL",
);
assert.ok(
  sitemap.text.includes('hreflang="x-default"'),
  "sitemap missing x-default alternate",
);

// Fetch the Worker response directly so no browser script can translate it.
for (const pathname of SEO_PAGE_PATHS) {
  const template = readFileSync(
    new URL(`../public${pathname}index.html`, import.meta.url),
    "utf8",
  );
  const main = template.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  assert.ok(main, pathname);
  const heading = main.match(/<h1\b[^>]*data-i18n="([^"]+)"/i)?.[1];
  const lead =
    pathname === "/"
      ? "refresh.hero.lead"
      : main.match(/<p\b[^>]*data-i18n="([^"]+)"/i)?.[1];
  assert.ok(lead, `${pathname}: translatable paragraph`);
  const page = pathname.split("/")[1] || "home";

  for (const lang of SEO_LANGS) {
    const path = `${pathname}?lang=${lang}`;
    const { response, text } = await fetchText(path);
    assert.equal(response.headers.get("content-language"), lang, path);
    if (page === "font-licenses") {
      const license = /<pre[^>]*lang="en"[^>]*>([\s\S]*?)<\/pre\s*>/i;
      assert.match(text, /<a[^>]*class="skip-link"[^>]*href="#main"/i);
      assert.match(text, /<nav[^>]*id="main-nav"/i);
      assert.ok(license.test(template));
      assert.equal(text.match(license)?.[1], template.match(license)[1], path);
    }
    const translations = PAGE_TRANSLATIONS[page][lang];
    for (const key of [heading, lead].filter(Boolean)) {
      const value = translations[key];
      assert.ok(value, `${path}: dictionary entry ${key}`);
      const bodies = [
        ...text.matchAll(
          /<(h1|p)\b[^>]*data-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/gi,
        ),
      ];
      const expected = escapeXml(
        value.replace(/<br\s*\/?>|<\/?(?:em|strong)>/gi, ""),
      );
      const rendered = bodies
        .filter(([, , id]) => id === key)
        .map(([, , , body]) =>
          body.replace(/<br\s*\/?>|<\/?(?:em|strong)>/gi, ""),
        );
      assert.equal(
        rendered.length,
        1,
        `${path}: missing localized paragraph ${key}`,
      );
      assert.equal(
        rendered[0].trim(),
        expected,
        `${path}: server did not localize ${key}`,
      );
    }

    const altKeys = [...template.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap(
      ([, value]) =>
        value.split("|").flatMap((pair) => {
          const [attribute, key] = pair.split(":");
          return attribute === "alt" && key ? [key] : [];
        }),
    );
    const imageTags = [...text.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => tag);
    for (const key of new Set(altKeys)) {
      const value = translations[key];
      assert.ok(value, `${path}: missing alt dictionary entry ${key}`);
      // An image can localize several attributes ("src:…|alt:…"), in any
      // order; find the one whose pairs include this alt key.
      const image = imageTags.find((tag) =>
        (tag.match(/data-i18n-attr="([^"]+)"/)?.[1] ?? "")
          .split("|")
          .includes("alt:" + key),
      );
      assert.ok(image, `${path}: missing localized image ${key}`);
      const alt = image.match(/\balt="([^"]*)"/i)?.[1];
      assert.notEqual(alt, undefined, `${path}: missing alt attribute ${key}`);
      assert.equal(
        decodeHtmlAttribute(alt),
        value,
        `${path}: server did not localize alt ${key}`,
      );
    }

    if (page === "opals") {
      // The section leads (the page has no eyebrow labels any more).
      for (const key of [
        "coins.lead",
        "coins.earnLead",
        "coins.missionBody",
        "coins.benefitBody",
      ]) {
        const value = translations[key];
        assert.ok(value, `${path}: missing lead dictionary entry ${key}`);
        const paragraph = [
          ...text.matchAll(
            /<p\b[^>]*data-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/p>/gi,
          ),
        ].find(([, id]) => id === key);
        assert.ok(paragraph, `${path}: missing localized lead ${key}`);
        assert.equal(
          paragraph[2].trim(),
          escapeXml(value),
          `${path}: server did not localize lead ${key}`,
        );
      }
    }

    if (page === "home" && ["en", "fr", "es"].includes(lang)) {
      for (const font of [
        "HakkouMincho-latin.woff2",
        "Kuramubon-latin.v2.woff2",
      ]) {
        assert.ok(
          text.includes('href="/assets/fonts/' + font + '"'),
          `${path}: missing early font preload ${font}`,
        );
      }
    }
  }
}

// Internal links name the page's language, so a crawler without the
// language cookie reaches the localized pages from each other, not only
// from the sitemap. English links stay parameter-free (its canonical
// form), hashes are kept, and asset links are untouched.
{
  const { text: ja } = await fetchText("/?lang=ja");
  assert.ok(ja.includes('href="/features/?lang=ja"'), "ja internal link");
  assert.ok(
    ja.includes('href="/#download"') === false,
    "ja hash link localized",
  );
  assert.ok(
    ja.includes('href="/?lang=ja#download"'),
    "ja hash link keeps hash",
  );
  assert.ok(!ja.includes('href="/premium/"'), "ja premium link localized");
  const { text: en } = await fetchText("/");
  assert.ok(
    en.includes('href="/features/"'),
    "en internal link parameter-free",
  );
  assert.ok(!en.includes('href="/features/?lang='), "en link has no lang");
  const { text: faqJa } = await fetchText("/faq/?lang=ja");
  assert.ok(
    faqJa.includes('href="/community/?lang=ja"'),
    "link inside a translated answer is localized",
  );
  assert.match(faqJa, /"@type":"FAQPage"/, "FAQPage structured data");
  assert.equal(
    (faqJa.match(/"@type":"Question"/g) || []).length,
    8,
    "FAQPage carries every visible question",
  );
  const { text: fontEs } = await fetchText("/font-licenses/?lang=es");
  assert.match(fontEs, /<meta property="og:locale" content="es_ES" \/>/);
  assert.match(
    fontEs,
    /<meta name="twitter:card" content="summary_large_image" \/>/,
  );
  const { text: communityJa } = await fetchText("/community/?lang=ja");
  assert.match(communityJa, /<title>作品広場 \| NIARIM<\/title>/);
  const { text: home } = await fetchText("/");
  assert.ok(
    home.includes(
      '"downloadUrl":"https://play.google.com/store/apps/details?id=com.niarim.niarim"',
    ),
    "SoftwareApplication downloadUrl",
  );
  assert.ok(
    home.includes('"sameAs":["https://www.youtube.com/@MIRANIMA_App"]'),
    "Organization sameAs",
  );
  assert.match(sitemap.text, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
}

console.log(
  `Worker SEO runtime audit passed (${SEO_PAGE_PATHS.length * SEO_LANGS.length} page-language responses)`,
);

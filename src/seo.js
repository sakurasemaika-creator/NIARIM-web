const XML_ESCAPE = /[&<>"']/g;
const XML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export const DEFAULT_LANG = "en";

export const SEO_PAGE_PATHS = [
  "/",
  "/about/",
  "/community/",
  "/child-safety/",
  "/contact/",
  "/faq/",
  "/features/",
  "/font-licenses/",
  "/help/",
  "/news/",
  "/opals/",
  "/premium/",
  "/privacy/",
  "/terms/",
  "/tokushoho/",
];

export function escapeXml(value) {
  return String(value).replace(XML_ESCAPE, (char) => XML_ENTITIES[char]);
}

export function localizedUrl(origin, pathname, lang) {
  const url = new URL(pathname, `${String(origin).replace(/\/$/, "")}/`);
  // English is the site's default language and uses the parameter-free URL.
  // All other language variants keep an explicit lang parameter.
  if (lang && lang !== DEFAULT_LANG) url.searchParams.set("lang", lang);
  return url.toString();
}

export function robotsTxt(origin) {
  const base = String(origin).replace(/\/$/, "");
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
}

// The date the public pages last changed in a way a crawler should
// revisit. The Worker cannot see file modification times, so this is
// updated by hand when the pages' content or metadata changes; a date
// that moves on its own would claim changes that never happened.
export const SITEMAP_LASTMOD = "2026-12-09";

export function sitemapXml(origin, langs) {
  const entries = SEO_PAGE_PATHS.flatMap((pathname) => {
    const alternates = langs
      .map(
        (lang) =>
          `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(localizedUrl(origin, pathname, lang))}" />`,
      )
      .join("");
    // x-default and the English default-language version must resolve to
    // the same URL; otherwise Google can treat /?lang=en and / as duplicates.
    const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(localizedUrl(origin, pathname, DEFAULT_LANG))}" />`;

    return langs.map(
      (lang) =>
        `<url><loc>${escapeXml(localizedUrl(origin, pathname, lang))}</loc><lastmod>${SITEMAP_LASTMOD}</lastmod>${alternates}${xDefault}</url>`,
    );
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries}</urlset>\n`;
}

export function applicationSchema(origin, languages) {
  const base = String(origin).replace(/\/$/, "");
  return {
    "@type": ["SoftwareApplication", "MobileApplication"],
    "@id": `${base}/#app`,
    name: "NIARIM",
    url: `${base}/`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: ["Android", "iOS"],
    inLanguage: languages,
    description:
      "NIARIM is a drawing and animation creation app for turning hand-drawn artwork into animated stories.",
    publisher: { "@id": `${base}/#organization` },
  };
}

export function ogLocaleAlternateMarkup(locales, activeLang) {
  return Object.entries(locales)
    .filter(([lang]) => lang !== activeLang)
    .map(
      ([, locale]) =>
        `<meta property="og:locale:alternate" content="${locale}">`,
    )
    .join("");
}

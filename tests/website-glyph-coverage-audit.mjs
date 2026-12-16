/**
 * Checks localized copy on every public route against the shipped WOFF2
 * unicode-range sets and the font-family computed by Chromium. No screenshots
 * or backend calls are required. Set FONT_AUDIT_STRICT=1 to fail on findings.
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const CSS = fs.readFileSync("public/css/site.css", "utf8");
const languages = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const language = process.env.FONT_AUDIT_LANG || "ja";
if (!languages.includes(language))
  throw Error(`Unsupported audit language: ${language}`);
const definedFaces = new Map();
const glyphs = {
  Kuramubon: new Set(),
  HakkouMincho: new Set(),
  Menu: new Set(),
};
for (const face of CSS.matchAll(/@font-face\s*\{([\s\S]*?)\}/g)) {
  const src = face[1];
  const name = src.match(/font-family:\s*"([^"]+)"/)?.[1] || "";
  const target = name.startsWith("Kuramubon")
    ? "Kuramubon"
    : name.startsWith("HakkouMincho")
      ? "HakkouMincho"
      : name.startsWith("NotoSerifMenu")
        ? "Menu"
        : null;
  if (!name) continue;
  if (!definedFaces.has(name)) definedFaces.set(name, new Set());
  const faceGlyphs = definedFaces.get(name);
  const ranges = src.match(/unicode-range:\s*([\s\S]*?);/)?.[1] || "";
  for (const range of ranges.matchAll(
    /U\+([0-9a-f]{4,6})(?:-([0-9a-f]{4,6}))?/gi,
  )) {
    const lo = parseInt(range[1], 16);
    const hi = parseInt(range[2] || range[1], 16);
    for (let point = lo; point <= hi; point++) {
      faceGlyphs.add(point);
      if (target) glyphs[target].add(point);
    }
  }
}
for (const [name, chars] of Object.entries(glyphs)) {
  if (chars.size < (name === "Menu" ? 20 : 500))
    throw Error(name + " CSS glyph range is incomplete");
}
// CSS text-transform also renders French and Spanish labels in uppercase.
const westernCapitals = "ÀÂÁÇÈÉÊÍÎÏÑÓÔÙÚÛŒ";
for (const name of ["HakkouMincho", "Kuramubon"]) {
  const missing = [...westernCapitals].filter(
    (c) => !glyphs[name].has(c.codePointAt(0)),
  );
  if (missing.length)
    throw Error(
      `${name} is missing French or Spanish capitals: ${missing.join(" ")}`,
    );
}
const routes = [
  "/",
  "/about/",
  "/features/",
  "/help/",
  "/premium/",
  "/opals/",
  "/community/",
  "/faq/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/tokushoho/",
  "/news/",
  "/font-licenses/",
  "/account-deletion/",
];
const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const browser = await chromium.launch(launchOptions());
const findings = [];
const routeReports = [];
try {
  for (const width of [390, 1280]) {
    for (const route of routes) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const url = new URL(route, base);
      url.searchParams.set("lang", language);
      const response = await page.goto(url.href, { waitUntil: "networkidle" });
      if (!response || response.status() !== 200)
        throw Error("Unavailable page: " + route);
      const renderedLanguage = await page.locator("html").getAttribute("lang");
      if (renderedLanguage !== language) {
        throw Error(
          `${route} requested ${language} and rendered ${renderedLanguage}`,
        );
      }
      await page.evaluate(async () => {
        document.querySelectorAll("details").forEach((d) => {
          d.open = true;
        });
        await document.fonts.ready;
      });
      const result = await page.evaluate(
        ({ h, b, m, route, language, faces }) => {
          const localFaces = new Map(
            faces.map(([name, points]) => [name, new Set(points)]),
          );
          const families = {
            Kuramubon: new Set(h),
            HakkouMincho: new Set(b),
            Menu: new Set([...m, ...b]),
          };
          const discovered = [];
          const unknownDetails = [];
          const totals = { Kuramubon: 0, HakkouMincho: 0, Menu: 0, unknown: 0 };
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
          );
          let node;
          while ((node = walker.nextNode())) {
            if (!node.textContent?.trim()) continue;
            const el = node.parentElement;
            if (
              !el ||
              el.closest(
                "script,style,noscript,template,[hidden],[aria-hidden='true'],[data-community-gallery]",
              )
            )
              continue;
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden")
              continue;
            const stack = style.fontFamily
              .split(",")
              .map((name) => name.trim().replace(/^["']|["']$/g, ""));
            if (language !== "ja") {
              const covered = stack.flatMap((name) =>
                localFaces.has(name) ? [localFaces.get(name)] : [],
              );
              if (!covered.length) {
                totals.unknown++;
                if (unknownDetails.length < 35)
                  unknownDetails.push({
                    text: node.textContent.trim().slice(0, 70),
                    font: style.fontFamily,
                  });
                continue;
              }
              totals[
                stack[0].startsWith("Kuramubon")
                  ? "Kuramubon"
                  : stack[0].startsWith("NotoSerifMenu")
                    ? "Menu"
                    : "HakkouMincho"
              ]++;
              const source = node.textContent;
              const rendered =
                style.textTransform === "uppercase"
                  ? source.toLocaleUpperCase(language)
                  : style.textTransform === "lowercase"
                    ? source.toLocaleLowerCase(language)
                    : source;
              const missing = [
                ...new Set(
                  [...rendered].filter(
                    (c) =>
                      c.trim() &&
                      !/\p{Default_Ignorable_Code_Point}/u.test(c) &&
                      !covered.some((set) => set.has(c.codePointAt(0))),
                  ),
                ),
              ].join("");
              if (missing) {
                const anchor = el.closest("[data-i18n],[data-i18n-html]") || el;
                discovered.push({
                  family: stack[0],
                  chars: missing,
                  where:
                    anchor.getAttribute("data-i18n") ||
                    anchor.getAttribute("data-i18n-html") ||
                    anchor.tagName,
                  text: rendered.trim().slice(0, 100),
                });
              }
              continue;
            }
            const firstFont = stack[0];
            const family = firstFont.startsWith("Kuramubon")
              ? "Kuramubon"
              : firstFont.startsWith("HakkouMincho")
                ? "HakkouMincho"
                : firstFont.startsWith("NotoSerifMenu")
                  ? "Menu"
                  : null;
            if (!family) {
              totals.unknown++;
              if (unknownDetails.length < 35)
                unknownDetails.push({
                  text: node.textContent.trim().slice(0, 70),
                  font: style.fontFamily.slice(0, 120),
                  tag: el.tagName,
                  className:
                    typeof el.className === "string"
                      ? el.className.slice(0, 70)
                      : "",
                });
              continue;
            }
            totals[family]++;
            const missing = [
              ...new Set(
                [...node.textContent].filter(
                  (c) =>
                    c.trim() &&
                    !/\p{Default_Ignorable_Code_Point}/u.test(c) &&
                    !families[family].has(c.codePointAt(0)),
                ),
              ),
            ].join("");
            if (!missing) continue;
            const ref =
              el.closest("[data-i18n],[data-i18n-html]") ||
              el.closest("h1,h2,h3,h4,h5,h6,button,summary,a") ||
              el;
            const attr =
              ref.getAttribute("data-i18n") ||
              ref.getAttribute("data-i18n-html");
            discovered.push({
              family,
              chars: missing,
              where:
                attr ||
                ref.tagName.toLowerCase() +
                  (ref.className && typeof ref.className === "string"
                    ? "." + ref.className.slice(0, 60).replaceAll(" ", ".")
                    : ""),
              text: node.textContent.trim().slice(0, 100),
            });
          }
          // All footer navigation links share the licensed body font.
          if (language === "ja")
            for (const a of document.querySelectorAll(
              ".site-footer .footer-col a",
            )) {
              const first = getComputedStyle(a)
                .fontFamily.split(",")[0]
                .trim()
                .replace(/^["\x27]|["\x27]$/g, "");
              if (!first.startsWith("HakkouMincho"))
                discovered.push({
                  family: first,
                  chars: "",
                  where: "footer:" + a.textContent.trim(),
                  text: "Footer font mismatch",
                });
            }
          const navCoin = document.querySelector(
            'header a[data-i18n="nav.coins"]',
          );
          if (language === "ja" && navCoin) {
            const first = getComputedStyle(navCoin)
              .fontFamily.split(",")[0]
              .trim()
              .replace(/^["\x27]|["\x27]$/g, "");
            if (!first.startsWith("Kuramubon"))
              discovered.push({
                family: first,
                chars: "",
                where: "navigation:coins",
                text: navCoin.textContent.trim(),
              });
          }
          if (language === "ja" && route === "/community/") {
            // The hierarchy as in the app: New / Ranking, then the metric
            // (bookmark count / recommendation count), then the periods.
            const labels = [
              ...document.querySelectorAll(
                "[data-community-mode],[data-community-metric],[data-community-tab]",
              ),
            ].map((x) => x.textContent.trim());
            const expected = [
              "新着",
              "ランキング",
              "ブックマーク数",
              "おすすめ数",
              "デイリー",
              "週間",
              "月間",
              "年間",
              "累計",
            ];
            if (JSON.stringify(labels) !== JSON.stringify(expected))
              discovered.push({
                family: "labels",
                chars: "",
                where: "community:period-tabs",
                text: JSON.stringify(labels),
              });
          }
          if (
            language === "ja" &&
            route === "/premium/" &&
            document.querySelector("main")?.textContent.includes("コイン・特典")
          ) {
            discovered.push({
              family: "copy",
              chars: "",
              where: "premium:obsolete-coin-navigation",
              text: "Legacy coin benefit label remains",
            });
          }
          return { discovered, totals, unknownDetails };
        },
        {
          h: [...glyphs.Kuramubon],
          b: [...glyphs.HakkouMincho],
          m: [...glyphs.Menu],
          route,
          language,
          faces: [...definedFaces].map(([name, points]) => [name, [...points]]),
        },
      );
      const unique = new Map();
      for (const f of result.discovered) {
        const key = f.family + ":" + f.where + ":" + f.chars;
        if (!unique.has(key)) unique.set(key, { route, width, ...f });
      }
      if (result.totals.unknown)
        unique.set("unapproved-font", {
          route,
          width,
          family: "unapproved-font",
          chars: "",
          where: "unapproved computed font family",
          text: JSON.stringify(result.unknownDetails).slice(0, 250),
        });
      findings.push(...unique.values());
      routeReports.push({
        language,
        route,
        width,
        ...result.totals,
        missingGroups: unique.size,
      });
      console.log("FONT_ROUTE", JSON.stringify(routeReports.at(-1)));
      if (result.unknownDetails.length)
        console.log(
          "FONT_UNKNOWN",
          JSON.stringify({ route, width, details: result.unknownDetails }),
        );
      await page.close();
    }
  }
  // No shipped glyph may draw ink far outside its own box. Three glyphs of
  // the HakkouMincho source (之 林 活) carried a small star 3.7–4.7 em to their
  // right, which showed as a stray "×" where a line ended early (Opals'
  // 「いつもの活動を」 at 390px). tools/font_strays.py removes such contours
  // when the subsets are built; this checks every web font face once.
  if (language === "ja") {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    await page.goto(new URL("/404.html", base).href, {
      waitUntil: "networkidle",
    });
    const strays = await page.evaluate(
      async (faces) => {
        const size = 40;
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        const out = [];
        for (const [family, points] of faces) {
          const text = points.map((p) => String.fromCodePoint(p)).join("");
          await document.fonts.load(`${size}px "${family}"`, text);
          context.font = `${size}px "${family}"`;
          for (const point of points) {
            const character = String.fromCodePoint(point);
            const m = context.measureText(character);
            if (!(m.width > 0)) continue;
            if (
              m.actualBoundingBoxRight > m.width + size / 2 ||
              m.actualBoundingBoxLeft > size / 2
            )
              out.push({
                family,
                character,
                right: Math.round(m.actualBoundingBoxRight),
                advance: Math.round(m.width),
              });
          }
        }
        return out;
      },
      [...definedFaces]
        .filter(([name]) => !/Fallback$/.test(name))
        .map(([name, points]) => [name, [...points]]),
    );
    for (const stray of strays)
      findings.push({
        route: "fonts",
        width: 0,
        family: stray.family,
        chars: stray.character,
        where: "stray ink outside the glyph box",
        text: `ink to ${stray.right}px, advance ${stray.advance}px at 40px`,
      });
    console.log("FONT_STRAY_INK", JSON.stringify(strays));
    await page.close();
  }
} finally {
  await browser.close();
}
console.log("FONT_FINDINGS", JSON.stringify(findings.slice(0, 150)));
console.log(
  "FONT_SUMMARY",
  JSON.stringify({
    language,
    missingGroups: findings.length,
    routes: routes.length,
    widths: 2,
    menuGlyphs: glyphs.Menu.size,
    headGlyphs: glyphs.Kuramubon.size,
    bodyGlyphs: glyphs.HakkouMincho.size,
  }),
);
if (findings.length && process.env.FONT_AUDIT_STRICT === "1")
  process.exitCode = 1;

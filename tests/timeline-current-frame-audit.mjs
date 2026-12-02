import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const languages = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const viewports = [
  { name: "sp360", width: 360, height: 800 },
  { name: "sp390", width: 390, height: 844 },
  { name: "pc", width: 1440, height: 1000 },
];
// The features page rebuilt in 2026-12 shows the tools, not the app's screens,
// so it has no Animation section any more. The Timeline capture now sits on
// Home (hero, flow and gallery) and About (the modes). Every rendered one of
// them is audited; an image a layout hides (no box at all) is skipped, a
// collapsed one (a box of zero size) still fails.
const routes = ["/", "/about/"];
const TIMELINE = '#main img[src*="/assets/images/app-captures/timeline"]';
const failures = [];

const browser = await chromium.launch(launchOptions());

for (const viewport of viewports) {
  for (const language of languages) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    for (const route of routes) {
      await page.goto(baseURL + route, { waitUntil: "networkidle" });
      await page.evaluate((lang) => {
        if (window.NIARIM_I18N?.applyLang) {
          window.NIARIM_I18N.applyLang(lang, { persist: false });
        } else {
          document.documentElement.lang = lang;
        }
      }, language);
      await page.waitForTimeout(220);
      // The feature image is lazy-loaded. In narrow layouts it can sit far
      // below the fold, so force the canonical Animation capture to load
      // instead of relying on intersection timing.
      await page.locator(TIMELINE).first().waitFor({ state: "attached" });
      await page.evaluate(
        (selector) =>
          Promise.all(
            [...document.querySelectorAll(selector)].map((img) => {
              img.loading = "eager";
              if (img.complete && img.naturalWidth > 0) return null;
              return new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              });
            }),
          ),
        TIMELINE,
      );

      const timelines = await page.evaluate(
        (selector) =>
          [...document.querySelectorAll(selector)]
            .filter((img) => img.getClientRects().length > 0)
            // The capture in the page's language: timeline-<lang>.webp.
            .filter((img) =>
              /\/assets\/images\/app-captures\/timeline(?:-(?:en|es|fr|ko|zh-Hans|zh-Hant))?\./.test(
                img.currentSrc || img.src,
              ),
            )
            .map((img) => {
              const rect = img.getBoundingClientRect();
              return {
                src: img.currentSrc || img.src,
                width: rect.width,
                height: rect.height,
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
              };
            }),
        TIMELINE,
      );

      const id = `${viewport.name}/${language}${route}`;
      if (!timelines.length) {
        failures.push({ id, kind: "timeline-capture-missing" });
        continue;
      }
      for (const timeline of timelines) {
        if (
          timeline.naturalWidth <= 0 ||
          timeline.naturalHeight <= 0 ||
          timeline.width <= 0 ||
          timeline.height <= 0
        ) {
          failures.push({ id, kind: "timeline-capture-collapsed", timeline });
        }
      }
    }

    await context.close();
  }
}

await browser.close();

if (failures.length) {
  console.error(JSON.stringify({ ok: false, failures }, null, 2));
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      combinations: routes.length * languages.length * viewports.length,
      checks: [
        "real timeline capture is present",
        "AVIF/WebP capture decodes successfully",
        "timeline capture keeps non-zero rendered geometry",
      ],
    },
    null,
    2,
  ),
);

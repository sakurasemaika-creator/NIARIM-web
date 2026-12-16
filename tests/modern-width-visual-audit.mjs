import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";
import fs from "node:fs/promises";
import path from "node:path";

const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const allPages = [
  "/",
  "/about/",
  "/features/",
  "/community/",
  "/premium/",
  "/help/",
  "/faq/",
  "/news/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/tokushoho/",
  "/404.html",
];
// AUDIT_PAGES and AUDIT_WIDTHS (comma separated) narrow or widen the sweep,
// e.g. the home page at every breakpoint-adjacent width.
const listFromEnv = (name) =>
  (process.env[name] || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
const pages = listFromEnv("AUDIT_PAGES").length
  ? listFromEnv("AUDIT_PAGES")
  : allPages;
const widths = listFromEnv("AUDIT_WIDTHS").length
  ? listFromEnv("AUDIT_WIDTHS").map(Number)
  : [320, 360, 390, 430, 768, 1024, 1280, 1440];
const languages = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const issues = [];
const metrics = [];
const slowNetworkMetrics = [];
const slowNetwork = {
  offline: false,
  latency: 150,
  downloadThroughput: 200000,
  uploadThroughput: 93750,
  connectionType: "cellular4g",
};
const browser = await chromium.launch(launchOptions());
const dir = "artifacts/modern-width-audit";
await fs.mkdir(dir, { recursive: true });
function issue(...parts) {
  issues.push(parts.join(" :: "));
}
// /features/ is the featured tools showcase (1698f5bf): each tool is named
// in an h2 with the engine's real output and the app's real screens as
// plain images. The SP/PC capture pairs this audit used to wait for (at
// least 9 .nr-feature-duo[data-paired-capture]) belonged to the former
// feature catalogue, and their script was removed with it (5d57e9fb).
async function featuredToolsShown(page) {
  return page.evaluate(() => {
    const section = document.querySelector("#recommended-features");
    const names = [...(section?.querySelectorAll("h2") || [])];
    return (
      names.length >= 9 &&
      names.every((name) => name.textContent.trim()) &&
      [...section.querySelectorAll("img")].every((img) =>
        img.getAttribute("src"),
      )
    );
  });
}
async function loadPage(page, route) {
  try {
    // Always pin Japanese audit pages to ja; the CI browser defaults to en-US
    // otherwise, resulting in English screenshots mislabeled as Japanese.
    const auditRoute = /[?&]lang=/.test(route)
      ? route
      : route + (route.includes("?") ? "&" : "?") + "lang=ja";
    const res = await page.goto(base + auditRoute, {
      waitUntil: "networkidle",
      timeout: 30000,
    });
    if (!res || res.status() >= 400) issue(route, "HTTP", res?.status());
    await page.evaluate(() => document.fonts?.ready);
  } catch (e) {
    issue(route, "navigation", e.message);
  }
}
async function measure(page, route, width, lang) {
  const v = await page.evaluate(() => {
    const body = document.body;
    const images = [...document.images].filter(
      (x) =>
        x.getBoundingClientRect().width > 0 &&
        x.getBoundingClientRect().height > 0 &&
        x.getBoundingClientRect().top < innerHeight + 100,
    );
    const resources = performance.getEntriesByType("resource");
    const screenshotImages = [
      ...document.querySelectorAll('img[src*="/assets/images/app-captures/"]'),
    ];
    const bodyFont = getComputedStyle(document.body).fontFamily;
    const headingFont = document.querySelector(
      "main h1:not(.nr-hero-wordmark),main h2",
    )
      ? getComputedStyle(
          document.querySelector("main h1:not(.nr-hero-wordmark),main h2"),
        ).fontFamily
      : "";
    const unpaired = screenshotImages.filter((img) => {
      // The standalone community/plaza app screen is SP-only by design;
      // only feature-gallery screenshots require matching PC captures.
      if (
        img.matches(".nr-plaza-capture-image") &&
        img.closest(".nr-plaza-capture")
      )
        return false;
      // The guide's auto-fill pair is the same phone canvas before and after
      // the run (kept on purpose, 8171de6): a comparison, not a screen
      // that has a PC capture.
      if (img.closest(".autofill-captures")) return false;
      // The community page shows each plaza screen as a PC/SP pair.
      const plazaPair = img.closest(".plaza-screen-pair");
      if (plazaPair)
        return !(
          plazaPair.querySelector(".plaza-screen-pc img") &&
          plazaPair.querySelector(".plaza-screen-sp img")
        );
      if (img.getAttribute("src")?.includes("/pc-")) return false;
      if (img.closest(".nr-hero-showcase"))
        return !img.closest(".nr-hero-phone");
      return !img.closest(".nr-duo,.nr-feature-duo");
    });
    return {
      screen: innerWidth,
      doc: document.documentElement.scrollWidth,
      scrollH: document.documentElement.scrollHeight,
      resources: resources.length,
      bytes: resources.reduce((s, r) => s + (r.transferSize || 0), 0),
      visibleBroken: images
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.src.slice(-120)),
      captured: screenshotImages.length,
      unpaired: unpaired.map((i) => i.src.slice(-70)),
      headings: [...document.querySelectorAll("h1")]
        .map((n) => n.textContent.trim())
        .slice(0, 3),
      bodyFont,
      headingFont,
      visible: !!body && getComputedStyle(body).visibility !== "hidden",
    };
  });
  if (v.doc > width + 2)
    issue(lang, route, width, "horizontal_overflow", v.doc);
  const actualLang = await page.evaluate(() => document.documentElement.lang);
  if (actualLang !== lang)
    issue(lang, route, width, "wrong_document_language", actualLang);
  // The website follows NIARIM's original brand font roles, not platform Noto Sans.
  if (lang === "ja" && !v.bodyFont.includes("HakkouMincho"))
    issue(lang, route, width, "body_font_not_HakkouMincho", v.bodyFont);
  if (lang === "ja" && v.headingFont && !v.headingFont.includes("Kuramubon"))
    issue(lang, route, width, "heading_font_not_Kuramubon", v.headingFont);
  if (v.visibleBroken.length)
    issue(
      lang,
      route,
      width,
      "broken_visible_images",
      JSON.stringify(v.visibleBroken),
    );
  if (v.unpaired.length)
    issue(
      lang,
      route,
      width,
      "unpaired_SP_captures",
      JSON.stringify(v.unpaired),
    );
  if (!v.visible || !v.headings.length)
    issue(lang, route, width, "missing_content");
  metrics.push({ lang, route, width, ...v });
  if (route === "/" && v.resources > 100)
    issue(lang, route, width, "too_many_home_resources", v.resources);
}
async function measureSlowNetwork(route) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    await context.route("**/api/community?**", (request) =>
      request.fulfill({ json: { works: [], unavailableReason: null } }),
    );
    const page = await context.newPage();
    const client = await context.newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.setCacheDisabled", { cacheDisabled: true });
    await client.send("Network.emulateNetworkConditions", slowNetwork);
    await page.addInitScript(() => {
      const timing = { lcp: null, layoutShifts: [] };
      window.niarimAuditTiming = timing;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) timing.lcp = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput)
            timing.layoutShifts.push([entry.startTime, entry.value]);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const response = await page.goto(base + route + "?lang=ja", {
      waitUntil: "networkidle",
      timeout: 45000,
    });
    if (!response?.ok()) throw new Error("HTTP " + response?.status());
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(() => {
      const { lcp, layoutShifts } = window.niarimAuditTiming;
      let largest = 0;
      let sum = 0;
      let first = null;
      let last = null;
      for (const [time, value] of layoutShifts) {
        if (first === null || time - last > 1000 || time - first > 5000) {
          first = time;
          sum = 0;
        }
        last = time;
        sum += value;
        largest = Math.max(largest, sum);
      }
      const navigation = performance.getEntriesByType("navigation")[0];
      return {
        lcpMs: lcp === null ? null : Math.round(lcp),
        cls: Number(largest.toFixed(3)),
        loadMs: Math.round(navigation.loadEventEnd),
        transferBytes: performance
          .getEntriesByType("resource")
          .reduce(
            (sum, entry) => sum + entry.transferSize,
            navigation.transferSize,
          ),
      };
    });
    if (result.lcpMs === null) throw new Error("No LCP measurement");
    slowNetworkMetrics.push({ route, ...result });
  } catch (error) {
    issue("slow_network", route, error.message);
  } finally {
    await context.close();
  }
}

try {
  for (const width of widths) {
    const page = await browser.newPage({
      viewport: { width, height: width <= 430 ? 844 : 960 },
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    });
    page.on("pageerror", (e) => issue("js_error", width, e.message));
    // Simulate an empty real public catalog instead of pretending that
    // the static local web server can contact AWS.
    await page.route("**/api/community?**", (r) =>
      r.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ works: [], unavailableReason: null }),
      }),
    );
    for (const route of pages) {
      await loadPage(page, route);
      if (route === "/features/") {
        if (!(await featuredToolsShown(page)))
          issue(
            "feature_captures_missing",
            width,
            "featured tools showcase is missing its tools",
          );
      }
      await measure(page, route, width, "ja");
      if ((width === 390 || width === 1440) && route !== "/404.html") {
        const name = (
          route === "/" ? "home" : route.replaceAll("/", "_")
        ).replace(/^_/, "");
        await page.screenshot({
          path: path.join(dir, "ja-" + width + "-" + name + ".png"),
          fullPage: true,
          animations: "disabled",
          timeout: 30000,
        });
      }
    }
    await page.close();
  }
  for (const lang of languages) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => issue("i18n_js_error", lang, e.message));
    await page.route("**/api/community?**", (r) =>
      r.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ works: [], unavailableReason: null }),
      }),
    );
    for (const route of ["/", "/features/", "/community/"]) {
      const sep = route.includes("?") ? "&" : "?";
      await loadPage(page, route + sep + "lang=" + encodeURIComponent(lang));
      if (route === "/features/") {
        if (!(await featuredToolsShown(page)))
          issue(
            "feature_captures_missing",
            lang,
            "featured tools showcase is missing its tools",
          );
      }
      const current = await page.evaluate(() => document.documentElement.lang);
      if (current !== lang) issue("language", route, lang, current);
      await measure(page, route, 390, lang);
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route("**/api/community?**", (r) => {
    const v = new URL(r.request().url()).searchParams.get("view");
    return r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        works: [],
        unavailableReason: null,
      }),
    });
  });
  await loadPage(page, "/community/");
  // The plaza hierarchy: New / Ranking first, and the periods only under
  // Ranking (the bookmark metric), so a period is reached through Ranking.
  for (const view of [
    "latest",
    "overall",
    "daily",
    "weekly",
    "monthly",
    "yearly",
  ]) {
    if (view === "latest") {
      await page.locator('[data-community-mode="latest"]').click();
    } else {
      await page.locator('[data-community-mode="ranking"]').click();
      await page.locator('[data-community-tab="' + view + '"]').click();
    }
    await page.waitForFunction(
      () =>
        document
          .querySelector("[data-community-gallery]")
          ?.getAttribute("aria-busy") === "false",
    );
    const message = await page.locator("[data-community-gallery]").innerText();
    if (!message.trim()) issue("community", view, "blank_state");
    if (await page.locator("[data-community-gallery] .community-card").count())
      issue("community", view, "fabricated_card");
  }
  await page.close();
  for (const route of ["/", "/help/", "/community/", "/opals/"]) {
    await measureSlowNetwork(route);
  }
} catch (e) {
  issue("audit_fatal", e.stack || e.message);
} finally {
  await browser.close();
}
await fs.writeFile(
  path.join(dir, "report.json"),
  JSON.stringify(
    {
      time: new Date().toISOString(),
      issues,
      metrics,
      slowNetwork,
      slowNetworkMetrics,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify(
    {
      pages: pages.length,
      widths: widths.length,
      langs: languages.length,
      checks: metrics.length,
      slowNetworkMetrics,
      issues: issues.slice(0, 35),
    },
    null,
    2,
  ),
);
if (issues.length) process.exit(1);

import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const widths = [320, 390, 560, 760, 1024, 1440];
const routes = [
  ["/about/", ".about-hero"],
  ["/community/", ".about-hero"],
  ["/features/", "#recommended-features .tp-head"],
  ["/help/", ".help-header"],
  ["/faq/", ".about-hero"],
  ["/news/", ".news-header"],
  ["/privacy/", ".legal-header"],
  ["/terms/", ".legal-header"],
  ["/tokushoho/", ".legal-header"],
];
const findings = [];
const browser = await chromium.launch(launchOptions());

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width <= 560 ? 844 : 1000 },
    locale: "ja-JP",
  });
  const page = await context.newPage();

  for (const [route, selector] of routes) {
    await page.goto(baseURL + route, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const state = await page.evaluate((heroSelector) => {
      const hero = document.querySelector(heroSelector);
      const heroRect = hero?.getBoundingClientRect();
      const column = hero?.parentElement?.getBoundingClientRect();
      const heads = [...document.querySelectorAll(".section-head")].map(
        (head) => {
          const r = head.getBoundingClientRect();
          const parent = head.parentElement?.getBoundingClientRect();
          return {
            leftDelta: parent ? Math.abs(r.left - parent.left) : 999,
            textAlign: getComputedStyle(head).textAlign,
          };
        },
      );
      return {
        hero: heroRect
          ? {
              leftDelta: column ? Math.abs(heroRect.left - column.left) : 999,
              textAlign: getComputedStyle(hero).textAlign,
            }
          : null,
        heads,
      };
    }, selector);
    if (!state.hero) {
      findings.push({ width, route, kind: "missing-page-heading" });
    } else if (
      state.hero.leftDelta > 2 ||
      !["left", "start"].includes(state.hero.textAlign)
    ) {
      findings.push({ width, route, kind: "page-heading-not-aligned", state });
    }
    state.heads.forEach((head, index) => {
      if (head.leftDelta > 2 || !["left", "start"].includes(head.textAlign)) {
        findings.push({
          width,
          route,
          kind: "section-heading-not-left-aligned",
          index,
          head,
        });
      }
    });
  }

  await page.goto(baseURL + "/about/", { waitUntil: "networkidle" });
  await page.waitForSelector("[data-about-unique-section]");
  const about = await page.evaluate(() => ({
    sections: document.querySelectorAll("[data-about-unique-section]").length,
    links: [
      ...document.querySelectorAll("[data-about-unique-section] a[href]"),
    ].map((a) => a.getAttribute("href")),
    overflow:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  }));
  if (
    about.sections !== 1 ||
    !about.links.includes("/features/#recommended-features") ||
    !about.links.includes("/help/") ||
    about.overflow > 2
  ) {
    findings.push({
      width,
      route: "/about/",
      kind: "signature-showcase",
      about,
    });
  }

  await page.goto(baseURL + "/features/", { waitUntil: "networkidle" });
  await page.waitForSelector("#recommended-features .tp-head h1");
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll("#recommended-features img")];
    for (const img of images) {
      img.loading = "eager";
      img.scrollIntoView({ block: "center" });
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    await Promise.all(
      images.map(
        (img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 7000);
              }),
      ),
    );
    window.scrollTo(0, 0);
  });
  const feature = await page.evaluate(() => {
    const section = document.querySelector("#recommended-features");
    const heading = section?.querySelector(".tp-head h1");
    const images = [...(section?.querySelectorAll("img") || [])];
    return {
      title: heading?.textContent?.trim() || "",
      number: section?.querySelector(".tp-index")?.textContent?.trim() || "",
      cards: section?.querySelectorAll(".tp-feature").length || 0,
      hasAutoFill: Boolean(section?.querySelector(".tp-fill")),
      hasSpeech: Boolean(section?.querySelector(".tp-speech")),
      hasSave: Boolean(section?.querySelector(".tp-save")),
      hasTheme: Boolean(section?.querySelector(".tp-theme")),
      hasWidgets: Boolean(section?.querySelector(".tp-widgets")),
      steps: [...(section?.querySelectorAll(".tp-step-no") || [])].map((el) =>
        el.textContent.trim(),
      ),
      imageCount: images.length,
      failedImages: images
        .filter((img) => !img.complete || img.naturalWidth <= 0)
        .map((img) => img.currentSrc || img.src),
      oldSections: document.querySelectorAll(".feature-section").length,
      oldNarratives: document.querySelectorAll(".feature-narrative").length,
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });
  if (
    feature.title !== "NIARIMのおすすめ機能" ||
    feature.number !== "01" ||
    feature.cards < 4 ||
    !feature.hasAutoFill ||
    !feature.hasSpeech ||
    !feature.hasSave ||
    !feature.hasTheme ||
    !feature.hasWidgets ||
    feature.steps.join(",") !== "1,2,3,4" ||
    feature.imageCount < 20 ||
    feature.failedImages.length > 0 ||
    feature.oldSections !== 0 ||
    feature.oldNarratives !== 0 ||
    feature.overflow > 2
  ) {
    findings.push({
      width,
      route: "/features/",
      kind: "featured-tools-content",
      feature,
    });
  }

  await context.close();
}

await browser.close();
console.log(
  JSON.stringify({ findings: findings.length, details: findings }, null, 2),
);
if (findings.length) process.exit(1);

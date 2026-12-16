/* Responsive visual audit for the curated Features page.
 *
 * The former nine-category catalogue has been replaced by the homepage's
 * NIARIM recommended-features section. Keep its original images and copy,
 * make sure the four auto-fill steps stay in order, and verify that the
 * complete section fits common phone, tablet and desktop widths.
 */
import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const widths = [390, 768, 1024, 1180, 1280, 1440, 1920];
const issues = [];
const browser = await chromium.launch(launchOptions());

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: 1200 },
    reducedMotion: "reduce",
    locale: "ja-JP",
  });
  const page = await context.newPage();
  await page.goto(baseURL + "/features/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector("#recommended-features .tp-head h1");

  await page.evaluate(async () => {
    const images = [...document.querySelectorAll("#recommended-features img")];
    for (const img of images) {
      img.loading = "eager";
      img.scrollIntoView({ block: "center" });
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    await Promise.all(
      images.map((img) =>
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

  const state = await page.evaluate(() => {
    const section = document.querySelector("#recommended-features");
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        width: r.width,
        height: r.height,
      };
    };
    const images = [...(section?.querySelectorAll("img") || [])].map((img) => ({
      src: img.currentSrc || img.src || "",
      loaded: img.complete && img.naturalWidth > 0,
      ...rect(img),
    }));
    const steps = [...(section?.querySelectorAll(".tp-step-no") || [])].map(
      (el) => el.textContent.trim(),
    );
    const descriptionCopies = [
      ...(section?.querySelectorAll(
        ".tp-feature > p:not(.tp-note):not(.tp-subnote), .tp-fill-text > p:not(.tp-note):not(.tp-subnote)",
      ) || []),
    ].map((paragraph) => ({
      key: paragraph.dataset.i18n || "",
      width: paragraph.getBoundingClientRect().width,
      containerWidth: paragraph.parentElement.getBoundingClientRect().width,
    }));
    return {
      section: section ? rect(section) : null,
      descriptionCopies,
      heading: section?.querySelector(".tp-head h1")?.textContent?.trim() || "",
      number: section?.querySelector(".tp-index")?.textContent?.trim() || "",
      cardCount: section?.querySelectorAll(".tp-feature").length || 0,
      autoFillSteps: steps,
      images,
      oldCatalogueSections:
        document.querySelectorAll(".feature-section").length,
      oldNarrativeBlocks:
        document.querySelectorAll(".feature-narrative").length,
      leakedKey: /\b(?:top\.unique|img)\.[a-z][\w.]*/i.test(
        document.body.innerText,
      ),
      mocks: document.querySelectorAll(
        ".fd-canvas-screen, .fd-app-screen, .fd-timeline-screen",
      ).length,
      clientWidth: document.documentElement.clientWidth,
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });

  const fail = (kind, detail = {}) => issues.push({ width, kind, ...detail });
  if (!state.section) {
    fail("showcase-section-missing");
  } else {
    if (
      state.section.left < -1 ||
      state.section.right > state.clientWidth + 1
    ) {
      fail("showcase-outside-viewport", { section: state.section });
    }
    if (state.heading !== "NIARIMのおすすめ機能")
      fail("heading-mismatch", { heading: state.heading });
    if (state.number !== "01")
      fail("section-number-mismatch", { number: state.number });
    // Descriptions are set to a readable measure: at most 880px inside the
    // 1040px column (home.css .tp-unique), full width below that.
    const narrowDescriptions = state.descriptionCopies.filter(
      (copy) =>
        copy.width < Math.min(copy.containerWidth, 880) * 0.95 ||
        copy.width > 881,
    );
    if (narrowDescriptions.length)
      fail("feature-descriptions-do-not-use-full-width", {
        descriptions: narrowDescriptions,
      });
    if (state.cardCount < 4)
      fail("feature-cards-missing", { count: state.cardCount });
    if (state.autoFillSteps.join(",") !== "1,2,3,4")
      fail("auto-fill-step-order", { steps: state.autoFillSteps });
    if (state.images.length < 20)
      fail("too-few-images", { count: state.images.length });
    const failed = state.images.filter((img) => !img.loaded);
    if (failed.length)
      fail("images-not-loaded", {
        count: failed.length,
        src: failed.slice(0, 8).map((img) => img.src),
      });
    if (state.images.some((img) => img.right > state.clientWidth + 1))
      fail("image-outside-viewport");
    if (state.oldCatalogueSections || state.oldNarrativeBlocks)
      fail("old-feature-catalogue-remains", {
        sections: state.oldCatalogueSections,
        narratives: state.oldNarrativeBlocks,
      });
  }
  if (state.leakedKey) fail("translation-key-leaked");
  if (state.mocks) fail("hand-drawn-ui-mock-visible", { count: state.mocks });
  if (state.overflow > 2)
    fail("horizontal-overflow", { overflow: state.overflow });

  await context.close();
}

await browser.close();
console.log(
  JSON.stringify({ widths, issues: issues.length, details: issues }, null, 2),
);
if (issues.length) process.exit(1);

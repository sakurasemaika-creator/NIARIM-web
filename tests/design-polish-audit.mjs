import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const widths = [
  320, 360, 375, 390, 430, 480, 520, 559, 560, 600, 640, 641, 700, 759, 760,
  834, 900, 1024, 1180, 1280, 1366, 1440, 1600, 1920,
];
const findings = [];
const browser = await chromium.launch(launchOptions());

for (const width of widths) {
  const height =
    width <= 430 ? 844 : width <= 759 ? 900 : width <= 1024 ? 1112 : 1000;
  const context = await browser.newContext({
    viewport: { width, height },
    locale: "ja-JP",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(baseURL + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    document.body.style.scrollBehavior = "auto";
  });

  const state = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".feature-row")].map(
      (el, index) => {
        const cs = getComputedStyle(el);
        return {
          index,
          paddingLeft: parseFloat(cs.paddingLeft),
          paddingRight: parseFloat(cs.paddingRight),
          radius: parseFloat(cs.borderTopLeftRadius),
        };
      },
    );
    const cards = [
      ...document.querySelectorAll(".screenshot-scroller .screenshot-card"),
    ].map((el, index) => {
      const cs = getComputedStyle(el),
        child = el.firstElementChild,
        childCs = child ? getComputedStyle(child) : null,
        rect = el.getBoundingClientRect();
      return {
        index,
        radius: parseFloat(cs.borderTopLeftRadius),
        overflow: cs.overflow,
        ratio: rect.width / rect.height,
        childRadius: childCs ? parseFloat(childCs.borderTopLeftRadius) : null,
      };
    });
    const body = getComputedStyle(document.body),
      footer = document.querySelector(".site-footer"),
      footerCs = footer ? getComputedStyle(footer) : null,
      footerBefore = footer ? getComputedStyle(footer, "::before") : null;
    const footerCols = footer
      ? [...footer.querySelectorAll(".footer-col")].map((el) => {
          const cs = getComputedStyle(el);
          return {
            radius: parseFloat(cs.borderTopLeftRadius),
            borderWidth: parseFloat(cs.borderTopWidth),
            background: cs.backgroundColor,
          };
        })
      : [];
    const finalCta = document.querySelector(".final-cta > .container"),
      finalCtaCs = finalCta ? getComputedStyle(finalCta) : null;
    return {
      rows,
      cards,
      bodyBackgroundImage: body.backgroundImage,
      footer: footer
        ? {
            dividerContent: footerBefore?.content,
            dividerBackground: footerBefore?.backgroundImage,
            dividerHeight: parseFloat(footerBefore?.height || "0"),
            dividerDisplay: footerBefore?.display,
            borderTopWidth: parseFloat(footerCs?.borderTopWidth || "0"),
            cols: footerCols,
          }
        : null,
      finalCta: finalCta
        ? {
            paddingLeft: parseFloat(finalCtaCs.paddingLeft),
            paddingRight: parseFloat(finalCtaCs.paddingRight),
            radius: parseFloat(finalCtaCs.borderTopLeftRadius),
          }
        : null,
      pageOverflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    };
  });

  const minInlinePadding = width <= 640 ? 16 : 24;
  state.rows.forEach((row) => {
    if (
      row.paddingLeft < minInlinePadding ||
      row.paddingRight < minInlinePadding
    )
      findings.push({ width, kind: "feature-padding", row });
    if (row.radius < 16) findings.push({ width, kind: "feature-radius", row });
  });
  state.cards.forEach((card) => {
    if (card.radius < 14)
      findings.push({ width, kind: "screenshot-radius", card });
    if (!["hidden", "clip"].includes(card.overflow))
      findings.push({ width, kind: "screenshot-clipping", card });
    if (Math.abs(card.ratio - 9 / 16) > 0.035)
      findings.push({ width, kind: "screenshot-ratio", card });
    if (card.index >= 2 && card.childRadius !== null && card.childRadius < 10)
      findings.push({ width, kind: "screenshot-inner-radius", card });
  });
  // The page background depth, the surfaced footer columns and the final CTA
  // card belong to the home before its rebuild on 2026-11-09 (ea80ca47; the
  // feature rows and screenshot cards above are gone too). Check them only
  // on that layout; the overflow and feature navigation checks below apply
  // to every layout.
  const legacyHome = state.rows.length > 0 || state.cards.length > 0;
  if (
    legacyHome &&
    (!state.bodyBackgroundImage || state.bodyBackgroundImage === "none")
  )
    findings.push({
      width,
      kind: "background-depth",
      actual: state.bodyBackgroundImage,
    });
  if (!state.footer) findings.push({ width, kind: "footer-missing" });
  else if (legacyHome) {
    // The separator is a purely visual surface. Chromium may normalize generated
    // text content to `none`; audit the rendered 1px gradient (or real border)
    // instead of coupling visual correctness to pseudo-element text serialization.
    const pseudoDividerVisible =
      state.footer.dividerDisplay !== "none" &&
      state.footer.dividerHeight >= 0.5 &&
      state.footer.dividerBackground !== "none";
    const dividerVisible =
      pseudoDividerVisible || state.footer.borderTopWidth >= 0.5;
    const surfacedCols = state.footer.cols.every(
      (col) => col.radius >= 12 && col.borderWidth >= 0.5,
    );
    if (!dividerVisible || !surfacedCols)
      findings.push({
        width,
        kind: "footer-surface-regression",
        footer: state.footer,
      });
  }
  if (!state.finalCta) {
    if (legacyHome) findings.push({ width, kind: "final-cta-surface-missing" });
  } else {
    const minCtaPadding = width <= 640 ? 20 : 24;
    if (
      state.finalCta.paddingLeft < minCtaPadding ||
      state.finalCta.paddingRight < minCtaPadding
    )
      findings.push({ width, kind: "final-cta-padding", cta: state.finalCta });
    if (state.finalCta.radius < 16)
      findings.push({ width, kind: "final-cta-radius", cta: state.finalCta });
  }
  if (state.pageOverflow > 2)
    findings.push({
      width,
      kind: "horizontal-overflow",
      amount: state.pageOverflow,
    });

  await page.goto(baseURL + "/features/", { waitUntil: "networkidle" });
  // The features page's own navigation. Until the 2026-12 renewal it was the
  // sticky .feature-nav bar; now it is the contents list .tp-jump at the top
  // of the page (thirteen tools), which is not sticky. Either way, on a phone
  // the links that do not fit must scroll sideways under a visible cue that
  // lets taps through, and every link must lead to a section of the page.
  const featureNav = await page.evaluate(() => {
    const nav = document.querySelector(".feature-nav, .tp-jump");
    if (!nav) return null;
    const list = nav.matches(".tp-jump") ? nav.querySelector("ul") : nav;
    const cs = getComputedStyle(nav),
      after = getComputedStyle(nav, "::after");
    return {
      kind: nav.matches(".tp-jump") ? "contents" : "bar",
      position: cs.position,
      overflowX: getComputedStyle(list).overflowX,
      overflows: list.scrollWidth > list.clientWidth + 1,
      fadeContent: after.content,
      fadePointerEvents: after.pointerEvents,
      deadLinks: [...nav.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute("href"))
        .filter((href) => !document.getElementById(href.slice(1))),
    };
  });
  if (!featureNav) findings.push({ width, kind: "feature-nav-missing" });
  else {
    if (featureNav.kind === "bar" && featureNav.position !== "sticky")
      findings.push({
        width,
        kind: "feature-nav-not-sticky",
        actual: featureNav.position,
      });
    if (featureNav.deadLinks.length)
      findings.push({
        width,
        kind: "feature-nav-dead-link",
        links: featureNav.deadLinks,
      });
    // The bar was checked at every phone width; the contents list wraps where
    // its links fit, so it is checked wherever they do not.
    if (featureNav.kind === "bar" ? width <= 640 : featureNav.overflows) {
      if (!["auto", "scroll"].includes(featureNav.overflowX))
        findings.push({
          width,
          kind: "feature-nav-not-scrollable",
          actual: featureNav.overflowX,
        });
      if (
        featureNav.fadeContent === "none" ||
        featureNav.fadeContent === "normal"
      )
        findings.push({ width, kind: "feature-nav-scroll-cue-missing" });
      if (featureNav.fadePointerEvents !== "none")
        findings.push({
          width,
          kind: "feature-nav-scroll-cue-blocks-input",
          actual: featureNav.fadePointerEvents,
        });
    }
  }
  await context.close();
}
await browser.close();
console.log(
  JSON.stringify(
    { auditedWidths: widths, designPolishFindings: findings.length, findings },
    null,
    2,
  ),
);
if (findings.length) process.exit(1);

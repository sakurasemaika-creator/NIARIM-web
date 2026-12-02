import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const widths = process.env.AUDIT_WIDTHS
  ? process.env.AUDIT_WIDTHS.split(",").map(Number)
  : [
      320, 339, 360, 375, 390, 414, 480, 520, 543, 559, 560, 600, 640, 641, 642,
      700, 732, 733, 759, 760, 768, 834, 900, 901, 1023, 1024, 1100, 1199, 1200,
      1279, 1280, 1366, 1440, 1600, 1920,
    ];
const languages = process.env.AUDIT_LANGS
  ? process.env.AUDIT_LANGS.split(",")
  : ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const captureWidths = new Set(widths);
const firstFoldWidths = new Set([320, 339, 360, 375, 390, 414]);
const outDir =
  process.env.AUDIT_HERO_DIR || "artifacts/intermediate-width-home";
const failures = [];
const screenshots = [];
const statesByLanguage = new Map();
await fs.mkdir(outDir, { recursive: true });
const browser = await chromium.launch(launchOptions());

function overlaps(a, b, tolerance = 2) {
  if (!a || !b) return false;
  return (
    a.left < b.right - tolerance &&
    a.right > b.left + tolerance &&
    a.top < b.bottom - tolerance &&
    a.bottom > b.top + tolerance
  );
}

function horizontalGap(a, b) {
  if (!a || !b) return null;
  return b.left - a.right;
}

function verticalGap(a, b) {
  if (!a || !b) return null;
  return b.top - a.bottom;
}

function ratioJump(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
    return 0;
  }
  return Math.abs(b - a) / a;
}

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: firstFoldWidths.has(width) ? 667 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();

  for (const language of languages) {
    await page.goto(baseURL + "/", { waitUntil: "networkidle" });
    // applyLang fetches another language's page bundle first (i18n.js) and
    // resolves once the page is translated; waiting a fixed time before reading
    // the page lost that race on a busy machine ("language-not-applied").
    await page.evaluate(async (lang) => {
      await window.NIARIM_I18N?.applyLang?.(lang, { persist: false });
      scrollTo(0, 0);
    }, language);
    await page.waitForTimeout(180);

    // The home rebuilt on 2026-11-09 (ea80ca47): a copy column and a
    // showcase of the real PC and phone captures, then the bottom bar.
    const rebuilt = await page.evaluate(() => {
      const rectOf = (el) => {
        if (!el) return null;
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
      if (!document.querySelector("#nr-hero-title")) return null;
      const de = document.documentElement;
      const inside = (selector) =>
        [...document.querySelectorAll(selector)]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && (r.left < -2 || r.right > innerWidth + 2);
          })
          .map(
            (el) =>
              // getAttribute: an SVG element's className is an object.
              `${el.tagName.toLowerCase()}.${el.getAttribute("class") || ""}`,
          );
      return {
        hero: rectOf(document.querySelector(".nr-hero")),
        title: rectOf(document.querySelector("#nr-hero-title")),
        lead: rectOf(document.querySelector(".nr-hero-lead")),
        copy: rectOf(document.querySelector(".nr-hero-copy")),
        action: rectOf(document.querySelector(".nr-hero-feature-link")),
        showcase: rectOf(document.querySelector(".nr-hero-showcase")),
        // 2026-11 redesign: the hero shows one upright phone; PC mode has
        // its own section further down.
        phone: rectOf(
          document.querySelector(".nr-hero-phone:not(.nr-hero-phone--side)"),
        ),
        outside: inside(".nr-hero *"),
        clientWidth: de.clientWidth,
        scrollWidth: Math.max(de.scrollWidth, document.body.scrollWidth),
        viewportHeight: innerHeight,
      };
    });
    if (rebuilt) {
      const id = `${width}px/${language}`;
      if (captureWidths.has(width)) {
        const file = `${width}px-${language}-home-hero-section.png`;
        await page.locator(".nr-hero").screenshot({
          path: path.join(outDir, file),
          animations: "disabled",
        });
        screenshots.push(file);
      }
      if (firstFoldWidths.has(width)) {
        const file = `first-fold-${width}px-${language}.png`;
        await page.screenshot({
          path: path.join(outDir, file),
          animations: "disabled",
          fullPage: false,
        });
        screenshots.push(file);
      }
      const parts = ["hero", "title", "lead", "copy", "action", "showcase"];
      const missing = parts.filter((part) => !rebuilt[part]?.width);
      if (missing.length) {
        failures.push({ id, kind: "missing-hero-part", missing });
        continue;
      }
      if (rebuilt.scrollWidth > rebuilt.clientWidth + 2)
        failures.push({ id, kind: "horizontal-overflow", state: rebuilt });
      if (rebuilt.outside.length)
        failures.push({
          id,
          kind: "hero-part-outside-viewport",
          parts: rebuilt.outside.slice(0, 6),
        });
      // The name and the way to the features are in the first screen.
      if (rebuilt.title.bottom > rebuilt.viewportHeight)
        failures.push({ id, kind: "title-below-first-fold", state: rebuilt });
      if (firstFoldWidths.has(width) && rebuilt.action.top > 2 * 667)
        failures.push({ id, kind: "action-too-far-down", state: rebuilt });
      // Side by side, the captures stay beside the copy; stacked, below it.
      const sideBySide = rebuilt.showcase.left >= rebuilt.copy.right - 2;
      if (sideBySide) {
        if (overlaps(rebuilt.copy, rebuilt.showcase))
          failures.push({
            id,
            kind: "copy-showcase-collision",
            state: rebuilt,
          });
      } else if (rebuilt.showcase.top < rebuilt.copy.bottom - 2) {
        failures.push({ id, kind: "showcase-over-copy", state: rebuilt });
      }
      if (rebuilt.phone && rebuilt.phone.width < Math.min(90, width * 0.2))
        failures.push({ id, kind: "phone-capture-too-small", state: rebuilt });
      // One pixel across a breakpoint must not jump the captures' size.
      const previous = statesByLanguage.get(language);
      if (
        previous?.rebuilt &&
        width - previous.width <= 2 &&
        previous.state.phone &&
        rebuilt.phone &&
        ratioJump(previous.state.phone.width, rebuilt.phone.width) > 0.35
      ) {
        failures.push({
          id,
          kind: "breakpoint-capture-size-jump",
          previous: previous.state.phone.width,
          current: rebuilt.phone.width,
        });
      }
      statesByLanguage.set(language, { width, state: rebuilt, rebuilt: true });
      continue;
    }

    const state = await page.evaluate(() => {
      const rectOf = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
          centerX: r.left + r.width / 2,
          centerY: r.top + r.height / 2,
        };
      };
      const rect = (selector) => rectOf(document.querySelector(selector));
      const hero = document.querySelector(".hero");
      const container = document.querySelector(".hero .container");
      const copy = document.querySelector(".hero-copy");
      const title = document.querySelector(".hero-title");
      const showcase = container?.querySelector(":scope > .hero-showcase");
      const legacyVisual = container?.querySelector(":scope > .hero-visual");
      const visual = showcase || legacyVisual;
      const visibleCards = showcase
        ? Array.from(showcase.querySelectorAll(":scope > .hero-preview-card"))
            .filter((card) => {
              const style = getComputedStyle(card);
              const r = card.getBoundingClientRect();
              return style.display !== "none" && r.width > 0 && r.height > 0;
            })
            .map(rectOf)
        : [];
      const de = document.documentElement;
      return {
        hero: rectOf(hero),
        container: rectOf(container),
        copy: rectOf(copy),
        title: rectOf(title),
        subtitle: rect(".hero-subtitle"),
        lead: rect(".hero-lead"),
        actions: rect(".hero-actions"),
        bridge: rect(".hero-bridge"),
        visual: rectOf(visual),
        visibleCards,
        visualOwner: showcase
          ? "showcase"
          : legacyVisual
            ? "legacy"
            : "missing",
        marquee: rect(".marquee-section"),
        columns: getComputedStyle(container).gridTemplateColumns,
        copyDisplay: getComputedStyle(copy).display,
        titleFontSize: title
          ? parseFloat(getComputedStyle(title).fontSize)
          : null,
        visualMaxWidth: visual ? getComputedStyle(visual).maxWidth : null,
        styleSheets: Array.from(
          document.styleSheets,
          (sheet) => sheet.href,
        ).filter(Boolean),
        paddingTop: parseFloat(getComputedStyle(hero).paddingTop),
        paddingBottom: parseFloat(getComputedStyle(hero).paddingBottom),
        clientWidth: de.clientWidth,
        scrollWidth: Math.max(de.scrollWidth, document.body.scrollWidth),
        viewportHeight: window.innerHeight,
      };
    });

    if (captureWidths.has(width)) {
      const hero = page.locator(".hero").first();
      if (await hero.isVisible()) {
        const file = `${width}px-${language}-home-hero-section.png`;
        await hero.screenshot({
          path: path.join(outDir, file),
          animations: "disabled",
        });
        screenshots.push(file);
      }
    }

    if (firstFoldWidths.has(width)) {
      const file = `first-fold-${width}px-${language}.png`;
      await page.screenshot({
        path: path.join(outDir, file),
        animations: "disabled",
        fullPage: false,
      });
      screenshots.push(file);
    }

    const id = `${width}px/${language}`;
    if (state.scrollWidth > state.clientWidth + 2) {
      failures.push({ id, kind: "horizontal-overflow", state });
    }
    if (!state.hero || !state.copy || !state.visual || !state.marquee) {
      failures.push({ id, kind: "missing-hero-part", state });
      continue;
    }
    if (Math.abs(state.marquee.top - state.hero.bottom) > 2) {
      failures.push({ id, kind: "hero-marquee-gap", state });
    }

    const trackCount = state.columns.trim().split(/\s+/).length;
    const copyVisualGap = horizontalGap(state.copy, state.visual);

    if (width <= 559) {
      if (trackCount < 2 || state.copyDisplay !== "contents") {
        failures.push({ id, kind: "sp-compact-composition-lost", state });
      }
      const leadVisualGap = horizontalGap(state.lead, state.visual);
      if (overlaps(state.lead, state.visual)) {
        failures.push({ id, kind: "sp-lead-phone-overlap", state });
      }
      if (leadVisualGap !== null && leadVisualGap < 8) {
        failures.push({
          id,
          kind: "sp-lead-phone-too-tight",
          leadVisualGap,
          state,
        });
      }
      if (
        Math.abs(state.lead.top - state.visual.top) > 4 ||
        state.actions.top < Math.max(state.lead.bottom, state.visual.bottom) + 4
      ) {
        failures.push({ id, kind: "sp-row-flow-broken", state });
      }
      if (state.bridge.top < state.actions.bottom - 2) {
        failures.push({ id, kind: "sp-actions-bridge-overlap", state });
      }
      const minPhone = width <= 339 ? 100 : 108;
      if (state.visual.width < minPhone || state.visual.width > 146) {
        failures.push({ id, kind: "sp-phone-size-outlier", state });
      }
      if (state.visualOwner === "showcase" && state.visibleCards.length !== 1) {
        failures.push({ id, kind: "sp-showcase-card-count", state });
      }
      if (state.paddingTop > 24 || state.paddingBottom > 22) {
        failures.push({ id, kind: "sp-padding-too-loose", state });
      }
      if (
        firstFoldWidths.has(width) &&
        state.marquee.top > state.viewportHeight
      ) {
        failures.push({
          id,
          kind: "sp-marquee-below-first-fold",
          marqueeTop: state.marquee.top,
          viewportHeight: state.viewportHeight,
          state,
        });
      }
    } else if (width <= 732) {
      if (trackCount < 2) {
        failures.push({
          id,
          kind: "compact-hero-lost-two-column-layout",
          state,
        });
      }
      if (overlaps(state.copy, state.visual)) {
        failures.push({ id, kind: "compact-columns-collision", state });
      }
      if (copyVisualGap !== null && copyVisualGap < 12) {
        failures.push({
          id,
          kind: "compact-columns-too-tight",
          copyVisualGap,
          state,
        });
      }
      if (state.visual.width < 145 || state.visual.width > 205) {
        failures.push({ id, kind: "compact-visual-size-outlier", state });
      }
      if (state.visualOwner === "showcase" && state.visibleCards.length !== 1) {
        failures.push({ id, kind: "compact-showcase-card-count", state });
      }
      if (state.paddingTop > 38 || state.paddingBottom > 36) {
        failures.push({ id, kind: "compact-padding-too-loose", state });
      }
    } else if (width <= 759) {
      if (trackCount < 2) {
        failures.push({
          id,
          kind: "transition-hero-lost-two-column-layout",
          state,
        });
      }
      if (overlaps(state.copy, state.visual)) {
        failures.push({ id, kind: "transition-columns-collision", state });
      }
      if (copyVisualGap !== null && copyVisualGap < 12) {
        failures.push({
          id,
          kind: "transition-columns-too-tight",
          copyVisualGap,
          state,
        });
      }
      if (state.visual.width < 210 || state.visual.width > 245) {
        failures.push({ id, kind: "transition-visual-size-outlier", state });
      }
      if (state.visualOwner === "showcase" && state.visibleCards.length !== 1) {
        failures.push({ id, kind: "transition-showcase-card-count", state });
      }
      if (state.paddingTop > 38 || state.paddingBottom > 36) {
        failures.push({ id, kind: "transition-padding-too-loose", state });
      }
    } else if (width <= 1023) {
      if (trackCount < 2) {
        failures.push({
          id,
          kind: "tablet-hero-lost-two-column-layout",
          state,
        });
      }
      if (overlaps(state.copy, state.visual)) {
        failures.push({ id, kind: "tablet-columns-collision", state });
      }
      if (copyVisualGap !== null && copyVisualGap < 16) {
        failures.push({
          id,
          kind: "tablet-columns-too-tight",
          copyVisualGap,
          state,
        });
      }
      if (state.visualOwner === "showcase") {
        if (state.visual.width < 320 || state.visual.width > 430) {
          failures.push({ id, kind: "tablet-showcase-size-outlier", state });
        }
        if (state.visibleCards.length !== 2) {
          failures.push({ id, kind: "tablet-showcase-card-count", state });
        }
        for (const card of state.visibleCards) {
          if (card.width < 145 || card.width > 210) {
            failures.push({
              id,
              kind: "tablet-showcase-card-size-outlier",
              card,
              state,
            });
          }
        }
      } else if (state.visual.width < 205 || state.visual.width > 290) {
        failures.push({ id, kind: "tablet-phone-size-outlier", state });
      }
      if (state.paddingTop > 50 || state.paddingBottom > 46) {
        failures.push({ id, kind: "tablet-padding-too-loose", state });
      }
    } else {
      if (trackCount < 2) {
        failures.push({
          id,
          kind: "desktop-hero-lost-two-column-layout",
          state,
        });
      }
      if (overlaps(state.copy, state.visual)) {
        failures.push({ id, kind: "desktop-columns-collision", state });
      }
      if (copyVisualGap !== null && copyVisualGap < 20) {
        failures.push({
          id,
          kind: "desktop-columns-too-tight",
          copyVisualGap,
          state,
        });
      }
      if (state.visualOwner === "showcase") {
        if (state.visual.width < 300 || state.visual.width > 560) {
          failures.push({ id, kind: "desktop-showcase-size-outlier", state });
        }
      } else if (state.visual.width < 295 || state.visual.width > 425) {
        failures.push({ id, kind: "desktop-phone-size-outlier", state });
      }
      if (
        !Number.isFinite(state.titleFontSize) ||
        state.titleFontSize < 54 ||
        state.titleFontSize > 86
      ) {
        failures.push({ id, kind: "desktop-title-size-outlier", state });
      }
      if (state.paddingTop > 66 || state.paddingBottom > 62) {
        failures.push({ id, kind: "desktop-padding-too-loose", state });
      }
    }

    const previous = statesByLanguage.get(language);
    if (previous?.width === 732 && width === 733) {
      if (ratioJump(previous.state.visual.width, state.visual.width) > 0.2) {
        failures.push({
          id,
          kind: "732-733-visual-density-jump",
          previous: previous.state,
          state,
        });
      }
    }
    if (previous?.width === 759 && width === 760) {
      if (ratioJump(previous.state.visual.width, state.visual.width) > 0.35) {
        failures.push({
          id,
          kind: "759-760-visual-density-jump",
          previous: previous.state,
          state,
        });
      }
      if (ratioJump(previous.state.titleFontSize, state.titleFontSize) > 0.22) {
        failures.push({
          id,
          kind: "759-760-title-density-jump",
          previous: previous.state,
          state,
        });
      }
    }
    if (previous?.width === 1023 && width === 1024) {
      if (ratioJump(previous.state.visual.width, state.visual.width) > 0.18) {
        failures.push({
          id,
          kind: "1023-1024-visual-density-jump",
          previous: previous.state,
          state,
        });
      }
      if (ratioJump(previous.state.titleFontSize, state.titleFontSize) > 0.18) {
        failures.push({
          id,
          kind: "1023-1024-title-density-jump",
          previous: previous.state,
          state,
        });
      }
      if (ratioJump(previous.state.paddingTop, state.paddingTop) > 0.28) {
        failures.push({
          id,
          kind: "1023-1024-padding-density-jump",
          previous: previous.state,
          state,
        });
      }
    }
    statesByLanguage.set(language, { width, state });
  }

  await context.close();
}

await browser.close();
const report = { findings: failures.length, screenshots, details: failures };
await fs.writeFile(
  path.join(outDir, "report.json"),
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exit(1);

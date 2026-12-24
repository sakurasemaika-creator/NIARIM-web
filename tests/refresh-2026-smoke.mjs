import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { launchOptions } from "./browser-launch.mjs";

const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const browsers = await chromium.launch(launchOptions());
const findings = [];
const widths = [320, 390, 768, 1280, 1440];
const langs = ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"];
const source = await fs.readFile(
  "public/assets/images/app-captures/source.txt",
  "utf8",
);
const screenshotMeta = Object.fromEntries(
  source
    .trim()
    .split("\n")
    .map((line) => line.split("=", 2)),
);
const captureNames = [
  "canvas",
  "layers",
  "onion-skin",
  "timeline",
  "audio-editor",
  "save-tree",
  "export",
  "workspace",
  "widget",
];
const log = (...args) => findings.push(args.join(" · "));
try {
  assert.equal(screenshotMeta.premium, "true");
  assert.equal(screenshotMeta.ads, "false");
  assert.equal(screenshotMeta.screens, "9");
  assert.equal(screenshotMeta.variants_per_screen, "4");
} catch (e) {
  log("Capture source", e.message);
}

try {
  for (const width of widths) {
    const page = await browsers.newPage({ viewport: { width, height: 900 } });
    page.on("pageerror", (e) => log("Browser JS", width, e.message));
    const res = await page.goto(base + "/", { waitUntil: "networkidle" });
    if (!res || res.status() >= 400) log("Home HTTP", width, res?.status());
    await page.evaluate(() => document.fonts.ready);
    const dims = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: innerWidth,
    }));
    if (dims.doc > dims.win + 2)
      log("Horizontal overflow", width, JSON.stringify(dims));
    const hero = await page.locator("#nr-hero-title").innerHTML();
    if (!hero.includes("NIARIM")) log("Brand wordmark missing", width);
    const paired = await page
      .locator(".nr-gallery-item .nr-duo[data-paired-capture]")
      .count();
    if (paired !== 9) log("PC/SP paired gallery count", width, paired);
    const imageDimensions = await page
      .locator(".nr-hero-showcase")
      .evaluate((el) => ({
        sp: [
          el.querySelector("[data-capture] img")?.naturalWidth,
          el.querySelector("[data-capture] img")?.naturalHeight,
        ],
      }));
    if (imageDimensions.sp[0] !== 640 || imageDimensions.sp[1] !== 1138)
      log(
        "SP screenshot native size",
        width,
        JSON.stringify(imageDimensions.sp),
      );
    const oldScripts = await page
      .locator(
        'script[src*="home-hero-showcase"],script[src*="popup-mock"],script[src*="user-request-fixes"]',
      )
      .count();
    if (oldScripts) {
      const sources = await page
        .locator(
          'script[src*="home-hero-showcase"],script[src*="popup-mock"],script[src*="user-request-fixes"]',
        )
        .evaluateAll((ns) => ns.map((n) => n.getAttribute("src")));
      log(
        "Obsolete mock runtime loaded on landing",
        width,
        JSON.stringify(sources),
      );
    }
    // The hero shows the canvas phone with the layers and timeline phones
    // behind it on each side at every width (owner's request, 2026-11-25:
    // fill the space beside the copy with real screens; the side screens
    // peek out tilted on narrow screens, 2026-12-15 SP finish). PC mode
    // has its own section further down.
    const stagePhones = await page
      .locator(".nr-hero-showcase [data-capture]")
      .evaluateAll(
        (figures) =>
          figures.filter((f) => f.getBoundingClientRect().width > 0).length,
      );
    if (stagePhones !== 3) log("Hero phone captures", width, stagePhones);
    const missingPair = await page.evaluate(
      () =>
        [
          ...document.querySelectorAll(
            "figure.nr-shot[data-capture]:not(.nr-hero-showcase *)",
          ),
        ].filter((f) => !f.closest(".nr-duo")).length,
    );
    if (missingPair) log("Unpaired mobile captures", width, missingPair);
    const count = await page.locator(".nr-gallery-item").count();
    if (count !== 9) log("Gallery count", width, count);
    if (width === 390 || width === 1440) {
      // Full-page snapshots do not naturally scroll through lazy screenshots.
      // Decode all real SP/PC captures first so visual evidence is complete,
      // not a grid of border-only rectangles below the initial viewport.
      const missing = await page
        .locator('img[src*="/assets/images/app-captures/"]')
        .evaluateAll(async (images) => {
          await Promise.all(
            images.map(async (img) => {
              img.loading = "eager";
              try {
                await img.decode();
              } catch (_) {
                /* checked below */
              }
            }),
          );
          return images
            .filter((img) => !img.naturalWidth)
            .map((img) => img.currentSrc || img.src);
        });
      if (missing.length)
        log("Unloaded screenshots", width, JSON.stringify(missing));
      await fs.mkdir("artifacts/refresh-2026", { recursive: true });
      await page.screenshot({
        path: "artifacts/refresh-2026/home-" + width + ".png",
        fullPage: true,
        animations: "disabled",
      });
    }
    if (width === 390) {
      const fonts = await page.evaluate(() => ({
        heading: getComputedStyle(document.querySelector("#nr-statement-title"))
          .fontFamily,
        body: getComputedStyle(document.querySelector(".nr-hero-lead"))
          .fontFamily,
      }));
      if (!fonts.heading.includes("Kuramubon"))
        log("Brand display font missing", JSON.stringify(fonts));
      if (!fonts.body.includes("HakkouMincho"))
        log("Brand body font missing", JSON.stringify(fonts));
      // The app is on Google Play: the store links on the home page (the
      // hero's, the closing section's and, since 6a28ac9e, the footer's) are
      // visible links to the listing, labelled even without the badge image.
      const store = await page
        .locator("[data-play-store-link]")
        .evaluateAll((links) =>
          links.map((link) => ({
            visible: link.getClientRects().length > 0,
            href: link.href,
            target: link.target,
            rel: link.rel,
            name: (
              link.querySelector("img:not([hidden])")?.alt || link.innerText
            ).trim(),
            height: link.getBoundingClientRect().height,
          })),
        );
      if (
        store.length !== 3 ||
        store.some(
          (link) =>
            !link.visible ||
            link.href !==
              "https://play.google.com/store/apps/details?id=com.niarim.niarim" ||
            link.target !== "_blank" ||
            link.rel !== "noopener noreferrer" ||
            !link.name.includes("Google Play") ||
            link.height < 48,
        )
      )
        log("Google Play store links", JSON.stringify(store));
      // Microsoft Store beside it (Windows): same three places, same checks.
      const msStore = await page
        .locator("[data-ms-store-link]")
        .evaluateAll((links) =>
          links.map((link) => ({
            visible: link.getClientRects().length > 0,
            href: link.href,
            target: link.target,
            rel: link.rel,
            name: (
              link.querySelector("img:not([hidden])")?.alt || link.innerText
            ).trim(),
            height: link.getBoundingClientRect().height,
          })),
        );
      if (
        msStore.length !== 3 ||
        msStore.some(
          (link) =>
            !link.visible ||
            link.href !== "https://apps.microsoft.com/detail/9N1M29B6ZLPQ" ||
            link.target !== "_blank" ||
            link.rel !== "noopener noreferrer" ||
            !link.name.includes("Microsoft") ||
            link.height < 48,
        )
      )
        log("Microsoft Store links", JSON.stringify(msStore));
    }
    if (width === 390) {
      // The palette swatches were removed from the home gallery on
      // 2026-11-24 (the theme block shows the app's real themes); the
      // gallery shows the base captures, phone and PC in the same colour.
      if (await page.locator(".nr-palette-button").count())
        log("Home gallery palette swatches should be gone");
      {
        const variant = 1;
        const state = await page
          .locator(".nr-gallery-item")
          .first()
          .evaluate((el) => ({
            src: el.querySelector("img").getAttribute("src"),
            color: el
              .querySelector(".nr-shot")
              .style.getPropertyValue("--capture-accent"),
          }));
        const expectedTail = "";
        // The capture is in the page's language: canvas-<lang>.webp.
        const localized = (name) =>
          new RegExp(
            "/" + name + "(?:-(?:en|es|fr|ko|zh-Hans|zh-Hant))?\\.webp$",
          );
        if (
          !localized("canvas" + expectedTail).test(
            new URL(state.src, base).pathname,
          )
        )
          log("Variant switch", variant, JSON.stringify(state));
        const expectedColors = ["#3AA6FF"];
        if (state.color.toUpperCase() !== expectedColors[variant - 1])
          log("Theme/frame mismatch", variant, state.color);
        const desktop = await page
          .locator(".nr-gallery-item")
          .first()
          .locator("[data-capture-pc]")
          .evaluate((el) => ({
            src: el.querySelector("img")?.getAttribute("src"),
            accent: el.style.getPropertyValue("--capture-accent"),
          }));
        if (
          !localized("pc-canvas" + expectedTail).test(
            new URL(desktop.src, base).pathname,
          )
        )
          log("PC gallery variant mismatch", variant, desktop.src);
        if (desktop.accent.toUpperCase() !== expectedColors[variant - 1])
          log("PC/SP accent mismatch", variant, desktop.accent);
      }
      for (const name of captureNames) {
        for (const variant of [1, 2, 3, 4]) {
          const suffix = variant === 1 ? "" : "-v" + variant;
          const url =
            base + "/assets/images/app-captures/" + name + suffix + ".webp";
          const result = await page.request.get(url);
          if (result.status() !== 200)
            log("Missing screenshot", url, result.status());
          const pc = await page.request.get(
            base + "/assets/images/app-captures/pc-" + name + suffix + ".webp",
          );
          if (pc.status() !== 200)
            log("Missing PC screenshot", name, variant, pc.status());
        }
      }
    }
    await page.close();
  }
  for (const lang of langs) {
    const page = await browsers.newPage({
      viewport: { width: 390, height: 844 },
    });
    page.on("pageerror", (e) => log("Browser JS", lang, e.message));
    await page.goto(base + "/?lang=" + encodeURIComponent(lang), {
      waitUntil: "networkidle",
    });
    const navigation = page.locator('button[aria-controls="main-nav"]');
    await navigation.click();
    const downloadLink = page.locator("header a.nav-release");
    await downloadLink.waitFor({ state: "visible" });
    const downloadLabel = await downloadLink.innerText();
    const expectedLabel = await page.evaluate(() =>
      window.NIARIM_I18N.translate(
        document.documentElement.lang,
        "nav.download",
      ),
    );
    const downloadUrl = new URL(await downloadLink.getAttribute("href"), base);
    if (
      (await downloadLink.getAttribute("data-i18n")) !== "nav.download" ||
      downloadLabel.trim() !== expectedLabel ||
      downloadUrl.pathname !== "/" ||
      downloadUrl.hash !== "#download" ||
      // English is the default language: its canonical URL has no lang.
      downloadUrl.searchParams.get("lang") !== (lang === "en" ? null : lang)
    )
      log(
        "Download navigation",
        lang,
        JSON.stringify({ downloadLabel, expectedLabel, url: downloadUrl.href }),
      );
    // In the phone menu the download link comes before the language menu
    // (i18n.js moves it there), so it is not pushed off the panel by the list.
    if (
      !(await downloadLink.evaluate(
        (link) =>
          link.nextElementSibling ===
          document.querySelector("header [data-lang-dropdown]"),
      ))
    )
      log("Download link before the language menu on phones", lang);
    await navigation.click();
    const viewer = page.locator("#capture-viewer");
    const trigger = page
      .locator(".nr-gallery-item")
      .first()
      .getByRole("button");
    await trigger.press("Enter");
    if (!(await viewer.isVisible())) log("Gallery opens from keyboard", lang);
    for (const [device, file] of [
      ["phone", "canvas"],
      ["desktop", "pc-canvas"],
    ]) {
      await viewer.locator('[data-device="' + device + '"]').click();
      const image = viewer.locator(".capture-stage img");
      await image.evaluate((img) => img.decode());
      const current = await image.evaluate(
        (img) => new URL(img.currentSrc).pathname,
      );
      // The viewer shows the capture in the page's language.
      const localized = "/" + file + (lang === "ja" ? "" : "-" + lang) + ".";
      if (!current.includes(localized))
        log("Viewer lost palette or device", lang, current);
    }
    await viewer.locator(".capture-zoom").click();
    if (
      (await viewer.locator(".capture-zoom").getAttribute("aria-pressed")) !==
      "true"
    )
      log("Viewer actual-size state", lang);
    await page.keyboard.press("Escape");
    if (
      (await viewer.isVisible()) ||
      !(await trigger.evaluate((b) => b === document.activeElement))
    )
      log("Viewer close and focus return", lang);
    const untranslated = await page
      .locator(
        ".nr-new-features [data-i18n], .capture-viewer [data-i18n], .capture-open [data-i18n]",
      )
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (n) =>
              n.textContent !==
              window.NIARIM_I18N.translate(
                document.documentElement.lang,
                n.dataset.i18n,
              ),
          )
          .map((n) => n.dataset.i18n),
      );
    if (untranslated.length) log("Showcase translations", lang, untranslated);
    const status = await page.evaluate(() => {
      const heroHeading = document.querySelector("#nr-hero-title");
      const heroLogo = heroHeading?.querySelector("img");
      const headerLogo = document.querySelector("header .brand-title");
      // The post-launch hero uses the exact header logo image rather than text.
      // Its accessible name comes from the image alt, not h1.textContent.
      return {
        lang: document.documentElement.lang,
        title: document.title,
        heroName:
          heroHeading?.textContent?.trim() ||
          heroLogo?.getAttribute("alt")?.trim() ||
          "",
        heroLogoSrc: heroLogo?.getAttribute("src"),
        headerLogoSrc: headerLogo?.getAttribute("src"),
        missing: [
          ...document.querySelectorAll(
            '[data-i18n^="refresh."],[data-i18n-html^="refresh."]',
          ),
        ]
          .map(
            (n) =>
              n.getAttribute("data-i18n") || n.getAttribute("data-i18n-html"),
          )
          .filter(
            (k) =>
              !Object.hasOwn(
                window.NIARIM_I18N_DICT[document.documentElement.lang] || {},
                k,
              ),
          ),
      };
    });
    if (
      status.lang !== lang ||
      !status.title ||
      !status.heroName.includes("NIARIM") ||
      !status.heroLogoSrc ||
      status.heroLogoSrc !== status.headerLogoSrc ||
      status.missing.length
    )
      log("Localization", lang, JSON.stringify(status));
    await page.goto(base + "/opals/?lang=" + encodeURIComponent(lang), {
      waitUntil: "networkidle",
    });
    const localizedCoins = await page.evaluate(() => {
      const language = document.documentElement.lang;
      const dict = window.NIARIM_I18N_DICT?.[language] || {};
      const main = document.querySelector(".coins-main");
      const keys = [...main.querySelectorAll("[data-i18n]")].map((el) =>
        el.getAttribute("data-i18n"),
      );
      return {
        language,
        missingKeys: keys.filter((key) => !Object.hasOwn(dict, key)),
        priceCaption: main
          .querySelector(".coins-table--priced caption")
          ?.textContent.trim(),
        priceRegionName: main
          .querySelector(".coins-scroll")
          ?.getAttribute("aria-label"),
        pricedCells: main.querySelectorAll(".coins-table--priced .coins-unit")
          .length,
        unitLabels: [
          ...main.querySelectorAll(".coins-table--priced .coins-unit"),
        ].filter((el) => !el.textContent.trim()).length,
        numericRewards:
          /\d[\d,]*\s*(?:COINS?|コイン|金币|金幣|코인|pièces|monedas)/i.test(
            main.querySelector("#earning")?.textContent || "",
          ),
        rawJapanese:
          language !== "ja" &&
          main.querySelector("[data-i18n='coins.earn']")?.textContent.trim() ===
            "オパールを集める",
        technical:
          /サーバー|SSV|安全性審査|実装済|未実装|本番交換|server validation|security review|backend|servidor|serveur|服务器|伺服器|서버/i.test(
            main.textContent,
          ),
      };
    });
    const opalName = {
      ja: "オパール",
      en: "Opals",
      "zh-Hans": "欧泊",
      "zh-Hant": "歐泊",
      ko: "오팔",
      fr: "opales",
      es: "ópalos",
    }[lang];
    if (
      localizedCoins.language !== lang ||
      localizedCoins.missingKeys.length ||
      localizedCoins.pricedCells !== 70 ||
      !localizedCoins.priceCaption?.includes(opalName) ||
      localizedCoins.priceRegionName !== localizedCoins.priceCaption ||
      localizedCoins.unitLabels ||
      localizedCoins.numericRewards ||
      localizedCoins.rawJapanese ||
      localizedCoins.technical
    ) {
      log(
        "Coins visitor copy / localization",
        lang,
        JSON.stringify(localizedCoins),
      );
    }
    await page.close();
  }
  const page = await browsers.newPage({
    viewport: { width: 1280, height: 960 },
  });
  for (const [path, selector] of [
    ["/features/", "#recommended-features .tp-head h1"],
    ["/premium/", ".nr-notice"],
    ["/opals/", "#benefits .coins-table--priced"],
    ["/help/", "#help-search-input"],
    ["/community/", "[data-community-gallery]"],
  ]) {
    page.on("pageerror", (e) => log("Interior JS", path, e.message));
    // /community/ never reaches "networkidle" when the public API is not
    // reachable (as in a sandboxed run): the gallery shows its error message,
    // but the failed /api/community request (a 502 whose body the page does
    // not read) is never reported as finished. Wait for the page's own
    // signal instead: the gallery clears aria-busy once the request has
    // settled (works, empty or error).
    const community = path === "/community/";
    const response = await page.goto(base + path, {
      waitUntil: community ? "load" : "networkidle",
    });
    if (community)
      await page
        .locator('[data-community-gallery][aria-busy="false"]')
        .waitFor({ state: "attached", timeout: 30000 })
        .catch(() => log("Community gallery never settled", path));
    if (response?.status() !== 200 || !(await page.locator(selector).count()))
      log("Interior missing", path, selector);
  }
  await page.goto(base + "/features/?lang=ja", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll("#recommended-features img")];
    images.forEach((image) => {
      image.loading = "eager";
    });
    await Promise.all(images.map((image) => image.decode().catch(() => null)));
  });
  const featureShowcase = await page.evaluate(() => {
    const section = document.querySelector("#recommended-features");
    const images = [...(section?.querySelectorAll("img") || [])];
    const pixelToneGrid = section?.querySelector(".tp-pixel-tone-grid");
    const pixelToneImages = [...(pixelToneGrid?.querySelectorAll("img") || [])];
    const pixelColorImage = section?.querySelector(
      ".tp-palette-demo--pixel .tp-palette-preview img",
    );
    const pixelToneColumns = pixelToneGrid
      ? getComputedStyle(pixelToneGrid)
          .gridTemplateColumns.split(" ")
          .filter(Boolean).length
      : 0;
    // Face-interior points of the v2 pixel-tone artwork (48x48): the tone
    // fills the hair and clothes only, so none of these may carry a tone
    // dot. (35,15) is hair in the v2 artwork, not face, so it is not here.
    const faceEdgeDots = [
      [12, 15],
      [12, 17],
      [12, 18],
      [13, 18],
      [35, 18],
      [13, 19],
      [14, 19],
      [34, 19],
      [14, 20],
      [15, 20],
    ];
    const faceToneLeaks = pixelToneImages.flatMap((image) => {
      if (image.naturalWidth !== 48 || image.naturalHeight !== 48) {
        return [image.currentSrc || image.src];
      }
      const canvas = document.createElement("canvas");
      canvas.width = 48;
      canvas.height = 48;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return [image.currentSrc || image.src];
      context.drawImage(image, 0, 0, 48, 48);
      const pixels = context.getImageData(0, 0, 48, 48).data;
      return faceEdgeDots
        .filter(([x, y]) => {
          const offset = (y * 48 + x) * 4;
          return (
            pixels[offset] === 48 &&
            pixels[offset + 1] === 36 &&
            pixels[offset + 2] === 64 &&
            pixels[offset + 3] === 255
          );
        })
        .map(([x, y]) => `${image.currentSrc || image.src} @ ${x},${y}`);
    });
    return {
      title: section?.querySelector(".tp-head h1")?.textContent.trim() || "",
      number: section?.querySelector(".tp-index")?.textContent.trim() || "",
      cards: section?.querySelectorAll(".tp-feature").length || 0,
      steps: [...(section?.querySelectorAll(".tp-step-no") || [])].map((node) =>
        node.textContent.trim(),
      ),
      imageCount: images.length,
      failedImages: images.filter((image) => image.naturalWidth <= 0).length,
      failedImageSources: images
        .filter((image) => image.naturalWidth <= 0)
        .map((image) => image.currentSrc || image.src),
      pixelToneImageCount: pixelToneImages.length,
      pixelToneImages48: pixelToneImages.every(
        (image) => image.naturalWidth === 48 && image.naturalHeight === 48,
      ),
      faceToneLeaks,
      pixelToneColumns,
      pixelColorImage48:
        pixelColorImage?.naturalWidth === 48 &&
        pixelColorImage?.naturalHeight === 48,
      oldCatalogue: document.querySelectorAll(".feature-section").length,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  if (
    featureShowcase.title !== "NIARIMのおすすめ機能" ||
    featureShowcase.number !== "01" ||
    featureShowcase.cards < 4 ||
    featureShowcase.steps.join(",") !== "1,2,3,4" ||
    featureShowcase.imageCount < 40 ||
    featureShowcase.failedImages ||
    featureShowcase.pixelToneImageCount !== 10 ||
    !featureShowcase.pixelToneImages48 ||
    featureShowcase.faceToneLeaks.length > 0 ||
    featureShowcase.pixelToneColumns !== 5 ||
    !featureShowcase.pixelColorImage48 ||
    featureShowcase.oldCatalogue ||
    featureShowcase.overflow > 2
  )
    log("Featured tools page", JSON.stringify(featureShowcase));
  // Check that the priced coin benefits page is actually usable, not just
  // advertised in landing-page copy, and that the cross-links work both ways.
  await page.goto(base + "/opals/?lang=ja", { waitUntil: "networkidle" });
  const coins = await page.evaluate(() => {
    const tables = document.querySelectorAll("#benefits .coins-table--priced");
    const table = tables[0];
    const rows = [...table.tBodies[0].rows];
    const benefitRows = rows.filter((row) =>
      row
        .querySelector("th[data-i18n], th > [data-i18n]")
        ?.getAttribute("data-i18n")
        .match(/^coins\.b\d+$/),
    );
    function rowWith(key) {
      return rows.find((row) =>
        row.querySelector(`th[data-i18n="${key}"], th [data-i18n="${key}"]`),
      );
    }
    // Read the visible leading number, independently of the unit and badge.
    function amounts(row) {
      return [...(row?.querySelectorAll("td") || [])].map((cell) =>
        Number(
          cell.textContent
            .trim()
            .match(/^−?([0-9][0-9,]*)/)?.[1]
            .replaceAll(",", ""),
        ),
      );
    }
    const pack = rowWith("coins.b11");
    const separate = rowWith("coins.compareSeparate");
    const saving = rowWith("coins.compareSaving");
    const selectedSingles = [0, 1, 2, 3, 4, 5, 10].map((i) =>
      amounts(rowWith("coins.b" + i)),
    );
    const singleTotal = selectedSingles.reduce(
      (sum, prices) => sum.map((n, i) => n + prices[i]),
      [0, 0, 0, 0, 0],
    );
    const separateAmounts = amounts(separate);
    const packAmounts = amounts(pack);
    const savingAmounts = amounts(saving);
    return {
      language: document.documentElement.lang,
      tableCount: tables.length,
      oldComparisonTable: !!document.querySelector(".coins-compare-table"),
      rowCount: rows.length,
      benefitRows: benefitRows.length,
      eachRowHasFiveDurations: rows.every(
        (row) => row.querySelectorAll("td").length === 5,
      ),
      singleTotal,
      separateAmounts,
      packAmounts,
      savingAmounts,
      expectedSavings: singleTotal.map((price, i) => price - packAmounts[i]),
      expectedBadges: singleTotal.map(
        (price, i) =>
          Math.round(((price - packAmounts[i]) * 100) / price) + "% OFF",
      ),
      missionAccordions: document.querySelectorAll(
        "#missions details.coins-accordion",
      ).length,
      loginMilestones: document.querySelectorAll(
        "#coin-login-bonus .coins-milestone-grid li",
      ).length,
      missionGoalSections: document.querySelectorAll(
        "#missions .coins-goal-group",
      ).length,
      loginAccordion: !!document.querySelector("#coin-login-bonus:not([open])"),
      hasPremiumLink: [
        ...document.querySelectorAll(".coins-conversion-panel a[href]"),
      ].some((link) => {
        const url = new URL(link.href);
        return (
          url.pathname === "/premium/" && url.searchParams.get("lang") === "ja"
        );
      }),
      units: document.querySelectorAll(
        "#benefits .coins-table--priced tbody .coins-unit",
      ).length,
      hasCurrencyLabel: /円|JPY|¥/.test(table.caption?.textContent || ""),
      hasOpalCaption: /オパール/.test(table.caption?.textContent || ""),
      hasOpalAmountHeading: /引き換えに必要なオパール数/.test(
        document.querySelector(".coins-list-title")?.textContent || "",
      ),
      hasCompletePackLabel:
        pack
          ?.querySelector("th [data-i18n='coins.b11']")
          ?.textContent.trim() === "コンプリートパック",
      // The rate is the same for every period, so the pack row states it
      // once, in its header (owner, 2026-11-24).
      completePackDiscounts: [
        ...(pack?.querySelectorAll(".coins-pack-tag") || []),
      ].map((el) => el.textContent.trim()),
      comparisonSavingsHaveNoBadges:
        !!separate &&
        !!saving &&
        !separate.querySelector(".coins-saving-badge") &&
        !saving.querySelector(".coins-saving-badge"),
      hasSeparateYearlyBaseline: /660,000.+550,000.+110,000.+17%/.test(
        document.querySelector("[data-i18n='coins.yearNote']")?.textContent ||
          "",
      ),
      featuredDiscountCardRemoved: !document.querySelector(
        ".coins-featured-deals,.coins-discount-tag--table",
      ),
      oldFullPremiumRemoved: !document
        .querySelector(".coins-main")
        ?.textContent.includes("フルPremium"),
      accordionTimesJapanese: ![
        ...document.querySelectorAll(".coins-accordion-content"),
      ].some((el) => /\b\d+(?:day|week|month|h|m)\b/.test(el.textContent)),
      earningShowsFixedRewards:
        /(?:[0-9０-９][,，0-9０-９]*\s*(?:枚|コイン|coins)|(?:コイン|coins)\s*[0-9０-９])/.test(
          document.querySelector("#earning")?.textContent || "",
        ),
      marketingExplainsInternals:
        /(?:サーバー|バックエンド|検証済み|未実装|API|内部処理)/.test(
          document.querySelector(".coins-main")?.textContent || "",
        ),
    };
  });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (
    coins.language !== "ja" ||
    coins.tableCount !== 1 ||
    coins.oldComparisonTable ||
    coins.rowCount !== 14 ||
    coins.benefitRows !== 12 ||
    !coins.eachRowHasFiveDurations ||
    coins.missionAccordions !== 4 ||
    coins.loginMilestones !== 54 ||
    // 12, not 13: the work-time missions (1–100000 hours) were removed on
    // purpose in 1fee4290 (owner, 2026-11-27). The app does not show them,
    // because they cannot earn Opals.
    coins.missionGoalSections !== 12 ||
    !coins.loginAccordion ||
    !coins.hasPremiumLink ||
    coins.units !== 70 ||
    coins.hasCurrencyLabel ||
    !coins.hasOpalCaption ||
    !coins.hasOpalAmountHeading ||
    !coins.hasCompletePackLabel ||
    !coins.hasSeparateYearlyBaseline ||
    coins.earningShowsFixedRewards ||
    coins.marketingExplainsInternals ||
    !same(coins.packAmounts, [9190, 18350, 41260, 55000, 550000]) ||
    !same(coins.separateAmounts, [18380, 36700, 82520, 110000, 1100000]) ||
    !same(coins.separateAmounts, coins.singleTotal) ||
    !same(coins.savingAmounts, coins.expectedSavings) ||
    !(
      coins.completePackDiscounts.length === 1 &&
      new Set(coins.expectedBadges).size === 1 &&
      coins.completePackDiscounts[0].includes(coins.expectedBadges[0])
    ) ||
    !coins.comparisonSavingsHaveNoBadges ||
    !coins.featuredDiscountCardRemoved ||
    !coins.oldFullPremiumRemoved ||
    !coins.accordionTimesJapanese
  ) {
    log("Coin catalog / accordion / pricing contract", JSON.stringify(coins));
  }
  await page.locator("#coin-login-bonus summary").click();
  if (!(await page.locator("#coin-login-bonus").evaluate((el) => el.open)))
    log("Login reward accordion does not expand");
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + "/opals/?lang=ja", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: innerWidth,
    }));
    if (layout.doc > layout.win + 2)
      log("Coins horizontal overflow", width, JSON.stringify(layout));
    await page.screenshot({
      path: "artifacts/refresh-2026/coins-" + width + ".png",
      fullPage: true,
      animations: "disabled",
    });
  }
  await page.goto(base + "/premium/", { waitUntil: "networkidle" });
  if (await page.locator(".about-cta").count())
    log("Redundant Premium start CTA should be removed");
  if (!(await page.locator(".premium-coin-panel a[href='/opals/']").count()))
    log("Premium to coins cross-link missing");

  // The newly linked stylesheet must really style the Premium -> Coins panel.
  const premiumContrast = await page.evaluate(() => {
    const panel = document.querySelector(".premium-coin-panel");
    const heading = panel?.querySelector("h2");
    // The panel may sit on the paper without its own fill: measure against
    // the first opaque background behind it.
    let bgNode = panel;
    while (
      bgNode &&
      /^rgba\(0, 0, 0, 0\)$|^transparent$/.test(
        getComputedStyle(bgNode).backgroundColor,
      )
    )
      bgNode = bgNode.parentElement;
    const panelBg = bgNode && getComputedStyle(bgNode).backgroundColor;
    const headingFg = heading && getComputedStyle(heading).color;
    function rgb(value) {
      return (value.match(/[0-9.]+/g) || []).slice(0, 3).map(Number);
    }
    function lum(value) {
      const a = rgb(value)
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }
    const ratio = (a, b) =>
      (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    // Since 65ce4517 the Worker points each stylesheet link at the copy
    // without comments (/css/generated/…, tools/build-css.mjs); a static
    // preview still serves the source file. Either is the page's stylesheet,
    // as long as it has loaded.
    const premiumSheet = [
      ...document.querySelectorAll('link[rel="stylesheet"]'),
    ].find((link) =>
      /^\/css\/(?:generated\/)?pages\/premium\.css$/.test(
        new URL(link.href).pathname,
      ),
    );
    return {
      hasStylesheet: !!premiumSheet?.sheet,
      panelBg,
      headingFg,
      contrast: headingFg && panelBg ? ratio(headingFg, panelBg) : 0,
    };
  });
  if (!premiumContrast.hasStylesheet || premiumContrast.contrast < 4.5)
    log("Premium coin panel contrast", JSON.stringify(premiumContrast));

  await page.goto(base + "/help/", { waitUntil: "networkidle" });
  // The help page mirrors the app's help: one card per entry of
  // tools/app-help-topic-map.json, which tools/sync-app-help.mjs keeps equal
  // to the app. It grew from 81 to 84 on purpose (bd97d269 「入り抜き」,
  // 4a6e545d 「作品の再生」「オパール・特典」), so read the number from the
  // map instead of pinning it here.
  const helpTopics = Object.keys(
    JSON.parse(await fs.readFile("tools/app-help-topic-map.json", "utf8")),
  ).length;
  const helpCards = await page.locator("[data-help-card]").count();
  if (
    !helpTopics ||
    helpCards !== helpTopics ||
    !(await page
      .locator('[data-help-card] [data-i18n="help.premiumExpiry.title"]')
      .count())
  )
    log(
      "Help must expose every app help topic including benefit expiry",
      JSON.stringify({ helpCards, helpTopics }),
    );
  await page.close();
} catch (error) {
  log("Unexpected error", error.stack || error.message);
} finally {
  await browsers.close();
}
await fs.mkdir("artifacts/refresh-2026", { recursive: true });
await fs.writeFile(
  "artifacts/refresh-2026/report.json",
  JSON.stringify(
    { testedAt: new Date().toISOString(), widths, langs, findings },
    null,
    2,
  ),
);
if (findings.length) {
  console.error(findings.join("\n"));
  process.exit(1);
}
console.log(
  "NIARIM refreshed site: five widths, seven locales, 36 images, four theme variants and core interior pages pass",
);

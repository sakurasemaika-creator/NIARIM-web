import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/features/index.html", "utf8");
const css = readFileSync("public/css/pages/home.css", "utf8");
const script = readFileSync("public/js/features-filter-samples.js", "utf8");
const dictionary = readFileSync("public/js/i18n-dict-showcase.js", "utf8");
const generator = readFileSync(
  ".github/workflows/generate-feature-showcases.yml",
  "utf8",
);

const videoSamples = [
  "fade",
  "rain",
  "fog",
  "noise-staticSnow",
  "noise-oldFilm",
  "noise-glitch",
  "falling-snow",
  "falling-petals",
  "falling-confetti",
  "sparkle",
  "heat-haze",
];

test("unique effect-filter samples are real videos made for manual playback", () => {
  assert.match(html, /id="tool-effect-filters"/);
  assert.equal((html.match(/<video\b/g) || []).length, videoSamples.length);
  for (const name of videoSamples) {
    assert.match(
      html,
      new RegExp(`src="/assets/images/engine/effects/${name}\\.mp4"`),
    );
    assert.match(
      html,
      new RegExp(`data-poster="/assets/images/engine/effects/${name}\\.webp"`),
    );
  }
  assert.doesNotMatch(html, /<video\b[^>]*\bautoplay\b/i);
  assert.equal((html.match(/<video\b[^>]*\bcontrols\b/g) || []).length, 11);
  assert.equal((html.match(/<video\b[^>]*\bpreload="none"/g) || []).length, 11);
  assert.doesNotMatch(
    html,
    /data-effect-toggle|data-effect-demo|tp-effect-demo__overlay/,
  );
});

test("retired effect variants are absent from the website", () => {
  assert.doesNotMatch(
    html,
    /noise-filmGrain|noise-colorNoise|effects\/sepia\.webp|effects\/monochrome\.webp/,
  );
  assert.doesNotMatch(
    dictionary,
    /top\.unique\.effectFilters\.(sepia|monochrome|noiseFilmGrain|noiseColorNoise)/,
  );
  assert.match(
    html,
    /data-i18n="top\.unique\.effectFilters\.colorAdjustmentBody"/,
  );
});

test("effect playback is thumbnail + play button until the first tap", () => {
  assert.match(
    script,
    /querySelectorAll\("#tool-effect-filters \.tp-effect-video"\)/,
  );
  // No native control bar over the poster before playback is requested:
  // the script removes it and puts one large play button in its place,
  // and only that tap loads the player (controls back on, then play).
  assert.match(script, /video\.removeAttribute\("controls"\)/);
  assert.match(script, /playButton\.className = "tp-effect-play"/);
  assert.match(script, /playButton\.addEventListener\("click"/);
  assert.match(script, /video\.controls = true/);
  assert.match(script, /video\.play\(\)/);
  assert.match(css, /\.tp-effect-play \{/);
  assert.match(html, /features-filter-samples\.js\?v=20261225/);
  assert.match(script, /video\.addEventListener\("play"/);
  assert.match(script, /other\.pause\(\)/);
  assert.match(script, /video\.pause\(\)/);
  assert.doesNotMatch(
    script,
    /classList\.toggle|requestAnimationFrame|canvas|getContext/,
  );
  assert.doesNotMatch(
    css,
    /tp-effect-demo__overlay|tp-rain-fall|tp-noise-shift|@keyframes tp-/,
  );
  assert.match(css, /\.tp-effect-video/);
  assert.match(css, /\.tp-effect-demo-grid/);
});

test("explicit-colour pixel art uses the dot-count source and exactly 48x48 pixels", () => {
  assert.match(
    html,
    /src="\/assets\/images\/engine\/effects\/dot-color-explicit-48-v1\.webp"\s+width="48"\s+height="48"/,
  );
  assert.doesNotMatch(
    html,
    /data-pixel-palette-preview|data-pixel-palette-fallback/,
  );
  assert.match(html, /--swatch:\s*#232943/i);
  assert.match(html, /--swatch:\s*#fae3b0/i);
});

test("dot-count and specified-colour samples are one paired pixel-art group", () => {
  assert.match(html, /class="tp-dot-options"/);
  assert.match(html, /class="tp-dot-option tp-dot-option--count"/);
  assert.match(html, /class="tp-dot-option tp-dot-option--palette"/);
  assert.doesNotMatch(html, /ドット絵：色を指定する/);
  assert.match(html, /class="tp-palette-demo tp-palette-demo--pixel"/);
  assert.match(css, /\.tp-dot-options\s*\{/);
  assert.match(css, /\.tp-palette-demo--pixel/);
});

test("filter overview and difference appear before the drawing-filter section", () => {
  const overview = html.indexOf('id="tool-filter-overview"');
  const difference = html.indexOf('id="tp-filter-difference-title"');
  const drawing = html.indexOf('id="tool-filters"');
  assert.ok(overview >= 0 && difference > overview && drawing > difference);
  assert.match(html, /data-i18n="top\.unique\.filterOverview\.body"/);
  assert.match(dictionary, /"top\.unique\.filterOverview\.title"/);
  assert.match(dictionary, /"top\.unique\.filterOverview\.body"/);
});

test("pixel-mode tone samples are image files, not CSS approximations", () => {
  const patterns = [
    "checker",
    "grid",
    "scatter",
    "stripe",
    "stripe-vertical",
    "stripe-diagonal",
    "diagonal",
    "brick",
    "dither",
    "sand",
  ];
  for (const pattern of patterns) {
    assert.match(
      html,
      new RegExp(
        `src="/assets/images/engine/pixel-tones/${pattern}-48-v2\\.webp"`,
      ),
    );
  }
  const toneImages = [
    ...html.matchAll(/<img\b[^>]*class="tp-tone-pixel-image"[^>]*>/g),
  ];
  assert.equal(toneImages.length, 10);
  for (const [tag] of toneImages) {
    assert.match(tag, /width="48"/);
    assert.match(tag, /height="48"/);
  }
  assert.match(generator, /Expected 48x48 ToneEngine sample/);
  assert.match(generator, /Expected 48x48 FilterEngine output/);
  assert.match(css, /grid-template-columns: repeat\(5, var\(--tp-pixel\)\)/);
  assert.doesNotMatch(html, /tp-tone-pixel-sample/);
  assert.doesNotMatch(css, /tp-tone-pixel-sample/);
});

test("all seven languages describe the app-rendered effect samples", () => {
  for (const language of ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"]) {
    assert.match(
      dictionary,
      new RegExp(`(?:^|\\n)\\s*${language}:|"${language}":`),
    );
  }
  for (const key of [
    "top.unique.filterOverview.title",
    "top.unique.filterOverview.body",
    "top.unique.dots.body",
    "top.unique.pixelColor.title",
    "top.unique.pixelColor.body",
    "top.unique.pixelColor.alt",
    "top.unique.effectFilters.body",
    "top.unique.effectFilters.fade",
    "top.unique.effectFilters.colorAdjustmentBody",
    "top.unique.effectFilters.valueAlignmentBody",
    "top.unique.valueFilter.title",
    "top.unique.valueFilter.body",
    "top.unique.valueFilter.original",
    "top.unique.valueFilter.after",
    "top.unique.valueFilter.originalGray",
    "top.unique.valueFilter.afterGray",
    "top.unique.effectFilters.fog",
    "top.unique.effectFilters.noiseStaticSnow",
    "top.unique.effectFilters.noiseOldFilm",
    "top.unique.effectFilters.noiseGlitch",
    "top.unique.effectFilters.snow",
    "top.unique.effectFilters.petals",
    "top.unique.effectFilters.confetti",
    "top.unique.effectFilters.sparkle",
    "top.unique.effectFilters.heatHaze",
    "top.unique.tone.pixelVertical",
    "top.unique.tone.pixelDiagonalStripe",
    "top.unique.tone.pixelBrick",
    "top.unique.tone.pixelDither",
  ]) {
    assert.match(dictionary, new RegExp(`"${key}"\\s*:`));
  }
});

test("value filter sample shows scattered luminance aligned after", () => {
  for (const name of [
    "filter-value-align-original-v13",
    "filter-value-align-after-v13",
    "filter-value-align-original-gray-v13",
    "filter-value-align-after-gray-v13",
  ]) {
    assert.match(
      html,
      new RegExp(`src="/assets/images/engine/${name}\\.webp"`),
    );
  }
  assert.match(html, /class="tp-filter-grid tp-value-grid"/);
  for (const key of [
    "top.unique.valueFilter.title",
    "top.unique.valueFilter.body",
    "top.unique.valueFilter.original",
    "top.unique.valueFilter.after",
    "top.unique.valueFilter.originalGray",
    "top.unique.valueFilter.afterGray",
  ]) {
    assert.equal(
      (
        dictionary.match(
          new RegExp(`"${key.replaceAll(".", "\\.")}"\\s*:`, "g"),
        ) || []
      ).length,
      7,
      key,
    );
  }
  assert.match(css, /\.tp-filter-grid\.tp-value-grid/);
  // The four value pictures share the full recommended-features width,
  // not the 192px tile cap the other sample grids use.
  assert.match(
    css,
    /\.tp-unique \.tp-filter-grid\.tp-value-grid \{[^}]*width: 100%;[^}]*grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);/,
  );
  // The value-filter block sits in the drawing-filter section, before the
  // effect-filter section, so it is not read as an effect-only feature.
  const valueBlock = html.indexOf("top.unique.valueFilter.title");
  const effectSection = html.indexOf('id="tool-effect-filters"');
  assert.ok(valueBlock >= 0 && effectSection > valueBlock);
});

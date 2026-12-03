import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/features/index.html", "utf8");
const css = readFileSync("public/css/pages/home.css", "utf8");
const script = readFileSync("public/js/features-filter-samples.js", "utf8");
const dictionary = readFileSync("public/js/i18n-dict-showcase.js", "utf8");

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
      new RegExp(`poster="/assets/images/engine/effects/${name}\\.webp"`),
    );
  }
  assert.doesNotMatch(html, /<video\b[^>]*\bautoplay\b/i);
  assert.equal((html.match(/<video\b[^>]*\bcontrols\b/g) || []).length, 11);
  assert.equal((html.match(/<video\b[^>]*\bpreload="none"/g) || []).length, 11);
  assert.match(html, /effects\/sepia\.webp/);
  assert.match(html, /effects\/monochrome\.webp/);
  assert.doesNotMatch(
    html,
    /data-effect-toggle|data-effect-demo|tp-effect-demo__overlay/,
  );
});

test("retired effect variants are absent from the website", () => {
  for (const retired of [
    "noise-filmGrain",
    "noise-colorNoise",
    "effects/sepia.webp",
    "effects/monochrome.webp",
  ]) {
    assert.doesNotMatch(html, new RegExp(retired.replace(/[.*+?^${}()|[\\]\\]/g, "\\\\test("effect playback uses native controls without CSS-generated effects", () => {")));
  }
  for (const key of [
    "top.unique.effectFilters.sepia",
    "top.unique.effectFilters.monochrome",
    "top.unique.effectFilters.noiseFilmGrain",
    "top.unique.effectFilters.noiseColorNoise",
  ]) {
    assert.doesNotMatch(dictionary, new RegExp(key.replace(/[.*+?^${}()|[\\]\\]/g, "\\\\test("effect playback uses native controls without CSS-generated effects", () => {")));
  }
  assert.match(html, /top.unique.effectFilters.colorAdjustmentBody/);
});

test("effect playback uses native controls without CSS-generated effects", () => {
  assert.match(
    script,
    /querySelectorAll\("#tool-effect-filters \.tp-effect-video"\)/,
  );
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

test("explicit-colour pixel art uses the same 80px pixel resolution as dithering", () => {
  assert.match(
    html,
    /src="\/assets\/images\/engine\/effects\/dot-color-explicit\.webp"\s+width="80"\s+height="53"/,
  );
  assert.doesNotMatch(
    html,
    /data-pixel-palette-preview|data-pixel-palette-fallback/,
  );
  assert.match(html, /--swatch:\s*#232943/i);
  assert.match(html, /--swatch:\s*#fae3b0/i);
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
      new RegExp(`src="/assets/images/engine/pixel-tones/${pattern}\\.webp"`),
    );
  }
  assert.equal((html.match(/class="tp-tone-pixel-image"/g) || []).length, 10);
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
    "top.unique.effectFilters.body",
    "top.unique.effectFilters.fade",
    "top.unique.effectFilters.colorAdjustmentBody",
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

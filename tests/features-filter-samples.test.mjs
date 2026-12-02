import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/features/index.html", "utf8");
const css = readFileSync("public/css/pages/home.css", "utf8");
const script = readFileSync("public/js/features-filter-samples.js", "utf8");
const dictionary = readFileSync("public/js/i18n-dict-showcase.js", "utf8");
const scene = readFileSync(
  "public/assets/images/engine/filter-motion-scene.webp",
);

test("recommended features page has both timeline-only moving filter samples", () => {
  assert.match(html, /id="tool-effect-filters"/);
  assert.match(html, /data-effect-demo="rain"/);
  assert.match(html, /data-effect-demo="noise"/);
  assert.equal((html.match(/data-effect-toggle/g) || []).length, 2);
  // Both toggles start stopped. Only these two buttons are counted: the
  // page has other pressed-state buttons (the wide capture's zoom).
  assert.equal(
    (
      html.match(
        /<button\b[^>]*\bdata-effect-toggle\b[^>]*aria-pressed="false"/g,
      ) || []
    ).length,
    2,
  );
  assert.doesNotMatch(html, /<video\b[^>]*\bautoplay\b/i);
  assert.match(script, /demo\.classList\.toggle\("is-playing", playing\)/);
  assert.match(
    script,
    /button\.setAttribute\("aria-pressed", String\(playing\)\)/,
  );
});

test("motion overlays are hidden until a preview is explicitly started", () => {
  assert.match(css, /\.tp-effect-demo__overlay\s*\{[^}]*opacity:\s*0/s);
  assert.match(
    css,
    /\.tp-effect-demo--rain\.is-playing \.tp-effect-demo__overlay/,
  );
  assert.match(
    css,
    /\.tp-effect-demo--noise\.is-playing \.tp-effect-demo__overlay/,
  );
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/);
});

test("explicit palette sample and pixel-mode tone examples are present", () => {
  assert.match(html, /data-pixel-palette-preview/);
  // The formatting workflow writes the style attribute as "--swatch: #…".
  assert.match(html, /--swatch:\s*#232943/i);
  assert.match(html, /--swatch:\s*#fae3b0/i);
  for (const pattern of [
    "checker",
    "grid",
    "scatter",
    "stripe",
    "diagonal",
    "dither",
    "sand",
  ]) {
    assert.match(html, new RegExp(`tp-tone-pixel-sample--${pattern}`));
  }
  assert.match(script, /const palette = \[/);
  assert.match(script, /context\.putImageData\(frame, 0, 0\)/);
  assert.equal(scene.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(scene.subarray(8, 12).toString("ascii"), "WEBP");
});

test("all seven site languages have the new filter and pixel-tone labels", () => {
  for (const language of ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"]) {
    assert.match(dictionary, new RegExp(`"${language}"\\s*:`));
  }
  for (const key of [
    "top.unique.filterDifference.title",
    "top.unique.effectFilters.play",
    "top.unique.effectFilters.stop",
    "top.unique.pixelColor.title",
    "top.unique.tone.pixelTitle",
    "top.unique.tone.pixelDiagonal",
  ]) {
    assert.match(dictionary, new RegExp(`"${key}"\\s*:`));
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// The page bundles carry the keys that scripts choose at runtime, too.
//
// The menu button's accessible name is picked in common-ui.js with
// `var key = open ? "common.menuClose" : "common.menuOpen"` and looked up
// with `translate(lang, key)`. The generator only collected keys written next
// to `translate(…, "…")`, so the bundles had neither key and the button was
// named 「メニューを開く／閉じる」 in every language.
const root = path.resolve(import.meta.dirname, "..");
const generatedDir = path.join(root, "public", "js", "generated");

function bundleOf(page) {
  const code = fs.readFileSync(
    path.join(generatedDir, `i18n-${page}.js`),
    "utf8",
  );
  const window = { NIARIM_I18N_DICT: {} };
  vm.runInContext(code, vm.createContext({ window }));
  return window.NIARIM_I18N_DICT;
}

test("every page bundle names the menu button in each language", () => {
  execFileSync(process.execPath, ["tools/generate-seo-i18n.mjs"], {
    cwd: root,
    stdio: "ignore",
  });
  const pages = fs
    .readdirSync(generatedDir)
    .filter((file) => /^i18n-[\w-]+\.js$/.test(file))
    .map((file) => file.slice("i18n-".length, -".js".length));
  assert.ok(pages.length >= 13, `only ${pages.length} bundles`);
  for (const page of pages) {
    // The account deletion page is a single form without the site header,
    // so it has no menu button to name.
    if (page === "account-deletion") continue;
    const dict = bundleOf(page);
    for (const key of ["common.menuOpen", "common.menuClose"]) {
      const ja = dict.ja?.[key];
      assert.ok(ja, `${page}: ja ${key}`);
      for (const lang of ["en", "fr", "es", "ko", "zh-Hans", "zh-Hant"]) {
        const value = dict[lang]?.[key];
        assert.ok(value, `${page}: ${lang} ${key} missing`);
        assert.notEqual(value, ja, `${page}: ${lang} ${key} is Japanese`);
      }
    }
  }
});

// The top page pairs some phone captures with PC / DeX versions. Their alt
// text comes from the page dictionary and must be localized.
test("PC capture alt text is localized on the pages that pair captures", () => {
  const source = fs.readFileSync(
    path.join(root, "public", "js", "pc-paired-captures.js"),
    "utf8",
  );
  assert.doesNotMatch(source, /[぀-ヿ一-鿿]/);
  const screens = [
    "canvas",
    "timeline",
    "layers",
    "onion-skin",
    "audio-editor",
    "save-tree",
    "export",
    "workspace",
    "widget",
  ];
  for (const page of ["home"]) {
    const dict = bundleOf(page);
    for (const lang of ["ja", "en", "fr", "es", "ko", "zh-Hans", "zh-Hant"]) {
      for (const key of [
        "refresh.screen.pcDevice",
        ...screens.map((screen) => "refresh.screen." + screen),
      ]) {
        assert.ok(dict[lang]?.[key], `${page}: ${lang} ${key}`);
      }
    }
  }
});
test("the Features page bundle carries the moved showcase in all languages", () => {
  execFileSync(process.execPath, ["tools/generate-seo-i18n.mjs"], {
    cwd: root,
    stdio: "ignore",
  });
  const dict = bundleOf("features");
  for (const lang of ["ja", "en", "fr", "es", "ko", "zh-Hans", "zh-Hant"]) {
    for (const key of [
      "top.unique.title",
      "top.unique.lead",
      "top.unique.brush.title",
      "top.unique.fill.body",
      "top.unique.speech.title",
      "img.timeline-speech-timestamps",
      "img.timeline-speech-timestamps.srcset",
      "img.save-slots",
      "img.save-slots.srcset",
    ]) {
      assert.ok(dict[lang]?.[key], `features: ${lang} ${key} missing`);
    }
  }
});

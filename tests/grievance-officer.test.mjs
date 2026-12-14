// インドIT Rules 2021の苦情担当者公表（お問い合わせ・ヘルプ・特商法）。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("contact page publishes the Grievance Officer", () => {
  const html = read("public/contact/index.html");
  assert.match(html, /contact\.grievance\.title/);
  assert.match(html, /Mizuki Nagura/);
  const dict = read("public/js/i18n-dict-contact.js");
  assert.equal(dict.match(/contact\.grievance\.title/g).length, 7);
  assert.equal(dict.match(/Mizuki Nagura/g).length, 7);
});

test("help topics and tokushoho name the officer/representative", () => {
  for (const lang of ["ja", "en", "zh-Hans", "zh-Hant", "ko", "fr", "es"]) {
    const topics = JSON.parse(read(`public/js/help-topics/${lang}.json`));
    assert.match(topics["help.entry85.desc"], /Mizuki Nagura/, lang);
    assert.match(
      topics["help.entry85.desc"],
      /support@miranima-studio\.com/,
      lang,
    );
  }
  assert.match(read("public/tokushoho/index.html"), /Mizuki Nagura/);
});

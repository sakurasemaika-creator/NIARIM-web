import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const js = readFileSync("public/js/user-request-fixes.js", "utf8");
const css = [
  readFileSync("public/css/site.css", "utf8"),
  ...readdirSync("public/css/pages").map((f) =>
    readFileSync("public/css/pages/" + f, "utf8"),
  ),
].join("\n");

assert.match(js, /className = "feature-pair"/);
assert.match(js, /pair\.append\(copyColumn, stack\)/);
assert.match(js, /copyColumn\.append\(narrative\)/);
assert.match(js, /stack\.append\(diagram\)/);
// The Features page now uses the homepage's curated .tp-* showcase rather
// than the old .feature-section catalogue. Keep the retired pair-layout grid
// from being reintroduced by a broad selector.
assert.doesNotMatch(
  css,
  /\.features-header ~ \.feature-section\s*\{[\s\S]*?display:\s*grid\s*!important/,
);
assert.doesNotMatch(
  css,
  /\.features-header ~ \.feature-section > \.feature-narrative/,
);

console.log("feature pair layout contract: ok");

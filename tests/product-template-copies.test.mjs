import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The product page template (About, Work Plaza) stays in each of the two
// pages' stylesheets instead of site.css, which every page loads: the other
// pages would download about 7KB of rules they never use. The two copies must
// stay the same, so a change to one is made to both.
const MARKER = "/* ---- from the former renewal-2026-12.css ---- */";

function productTemplate(path) {
  const css = readFileSync(path, "utf8");
  const start = css.indexOf(MARKER);
  assert.notEqual(start, -1, `${path} carries the product template`);
  const rest = css.slice(start + MARKER.length);
  const next = rest.search(/\/\* ---- from the former /);
  return next === -1 ? rest : rest.slice(0, next);
}

test("About and Work Plaza carry the same product template", () => {
  const about = productTemplate("public/css/pages/about.css");
  const community = productTemplate("public/css/pages/community.css");
  assert.match(about, /#main \.prod-grid\s*\{/);
  assert.equal(community, about);
});

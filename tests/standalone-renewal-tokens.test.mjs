import { test } from "node:test";
import assert from "node:assert/strict";
import { cssBlocks, readCss } from "./css-sections.mjs";

// The not-found page, the account deletion page and the font licences do not
// load site.css. The 2026-12 renewal set the site's type sizes and page head
// in site.css only, so these pages kept the older sizes and dark brown
// headings. Their own stylesheets end with the same tokens and ink headings;
// this keeps them in step.
const TOKENS = [
  "--fs-body",
  "--fs-small",
  "--fs-caption",
  "--fs-page-title",
  "--fs-section-title",
  "--page-head-pad",
  "--section-pad",
];

function renewalTokens(text) {
  const block = cssBlocks(text)
    .filter((b) => b.from === "renewal-2026-12.css")
    .map((b) => b.text)
    .join("\n");
  const root = block.match(/:root\s*\{([^}]*)\}/);
  assert.ok(root, "no :root in the renewal block");
  return Object.fromEntries(
    TOKENS.map((name) => [
      name,
      root[1].match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim(),
    ]),
  );
}

test("the standalone pages use the renewal's type sizes and ink headings", () => {
  const site = renewalTokens(readCss("site.css"));
  for (const name of TOKENS) assert.ok(site[name], `site.css ${name}`);
  for (const page of ["404.css", "account-deletion.css", "font-licenses.css"]) {
    const css = readCss(`pages/${page}`);
    assert.deepEqual(renewalTokens(css), site, page);
    const block = cssBlocks(css)
      .filter((b) => b.from === "renewal-2026-12.css")
      .map((b) => b.text)
      .join("\n");
    assert.match(
      block,
      /:where\(h1, h2, h3, h4\)\s*\{\s*color: var\(--ink\);/,
      `${page}: headings in ink`,
    );
  }
});

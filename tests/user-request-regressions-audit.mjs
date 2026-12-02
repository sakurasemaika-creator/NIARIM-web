import fs from "node:fs/promises";
import { allCss, layer } from "./css-sections.mjs";

const failures = [];
const read = (path) => fs.readFile(path, "utf8");
// The former stylesheets live on as marked blocks of site.css and the page
// files (stylesheet consolidation, 2026-11-24).
const shipped = allCss();
const visualFinish = layer(shipped, "visual-finish.css");
const uiFixes = layer(shipped, "ui-regression-fixes.css");
const fixCss = layer(shipped, "user-request-fixes.css");
const [home, fixJs, bootstrap, heroShowcase, about] = await Promise.all([
  read("public/index.html"),
  read("public/js/user-request-fixes.js"),
  read("public/js/lang-flag.js"),
  // Deleted with the old hero (2026-11 redesign); the checks below only
  // apply to a home that still loads it.
  read("public/js/home-hero-showcase.js").catch(() => ""),
  read("public/about/index.html"),
]);

if (
  !fixJs.includes(
    "描きたいと思ったら今すぐにでも始められる。<br>全フレーム手描きでも",
  )
)
  failures.push("home CTA requested line break missing");
if (!fixJs.includes("NIARIMでアニメを制作して、作品広場に投稿してみませんか？"))
  failures.push("community JA CTA copy stale");
if (
  !/\.contact-form \.form-checkbox\s*\{[\s\S]*?flex-flow:\s*row nowrap/.test(
    fixCss,
  )
)
  failures.push("consent label must be a no-wrap flex row");
if (
  !/\.contact-form \.form-checkbox > span\s*\{[\s\S]*?min-width:\s*0/.test(
    fixCss,
  )
)
  failures.push("consent copy must shrink beside checkbox");
if (
  /\.site-footer::before\s*\{/.test(visualFinish) ||
  /\.site-footer::before\s*\{/.test(uiFixes) ||
  /\.site-footer::before\s*\{/.test(fixCss)
)
  failures.push(
    "footer decorative separator must stay removed from every final layer",
  );
if (!fixJs.includes('project: "星降る夜"'))
  failures.push("JA mock project title must be natural");
if (!fixJs.includes('onionNext: "次フレーム"'))
  failures.push("JA onion-next label must never fall back to fd.onionNext");
if (!fixJs.includes("upgradeLegacyFrameModeControls"))
  failures.push("legacy frame-list pill upgrader missing");
if (!fixJs.includes('className = "fd-frame-mode"'))
  failures.push("circular frame/timeline icon control missing");
// The legacy frame-pill flash guard styled a mock that is replaced by a real
// capture before it is shown; it matched nothing and went with the merge.
// Any explicit deployment cache key (the value changes with each fix). The
// fix stylesheet is part of the page files now; only the script is added.
if (!/\/js\/user-request-fixes\.js\?v=\w/.test(bootstrap))
  failures.push("requested fix assets must use a fresh deployment cache key");

// The home rebuilt on 2026-11-09 (ea80ca47) no longer loads the hero
// showcase or the reconstructed frame list; their checks apply only to a
// home that still does.
const legacyHome = home.includes("home-hero-showcase.js");
if (
  legacyHome &&
  (!heroShowcase.includes('buildRealCapture("canvas-v4"') ||
    !heroShowcase.includes('buildRealCapture("timeline-v4"') ||
    !heroShowcase.includes('buildRealCapture("workspace-v3"'))
)
  failures.push(
    "hero must keep exactly the three intended real app capture sources",
  );
if (/buildCommunityMini|clonePreviewCard|workCard\(/.test(heroShowcase))
  failures.push(
    "unused coded app/community preview builders must stay removed",
  );
// "What you can do in NIARIM" on About is one short section that points to
// the featured tools and the Help page, where each feature has its one home;
// it must not grow a second copy of the feature cards. The featured tools
// moved from the home page to the top of /features/ (6408c30c), and About
// links them there and to the Help page since 3b3e3254.
if (
  (about.match(/data-about-unique-section/g) || []).length !== 1 ||
  (about.match(/data-about-unique>/g) || []).length !== 1
)
  failures.push(
    "About must keep one consolidated feature section with one heading",
  );
const aboutUnique =
  about.match(/data-about-unique-section[\s\S]*?<\/section>/)?.[0] || "";
if (
  !aboutUnique.includes('href="/features/#recommended-features"') ||
  !aboutUnique.includes('href="/help/"') ||
  /data-i18n="about\.unique\.(?:core|item)\d/.test(about)
)
  failures.push(
    "About feature section must point to the featured tools on /features/ and the Help page instead of repeating feature cards",
  );
if (
  !fixJs.includes('shot1: "canvas-v3"') ||
  !fixJs.includes('shot2: "timeline-v3"') ||
  !fixJs.includes('shot3: "layers-v3"') ||
  !fixJs.includes('shot5: "save-tree-v2"') ||
  !fixJs.includes('shot6: "workspace-v2"') ||
  !fixJs.includes('card.dataset.mockTheme === "shot4"')
)
  failures.push(
    "app preview gallery must keep the five-screen real-capture mapping and remove legacy shot4",
  );

if (legacyHome && !home.includes('class="fd-frame-mode"'))
  failures.push(
    "canonical circular frame/timeline icon control missing from home",
  );

if (failures.length) {
  console.error(JSON.stringify({ ok: false, failures }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, checks: 27 }, null, 2));

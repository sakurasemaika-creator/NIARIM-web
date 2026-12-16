// The community page shows one side of the plaza at a time, like the app:
// landscape works first, a switch to portrait works, and the place each
// ranked work has within its side (ties share a place, a work left out does
// not move the others). Also the empty side, the remembered choice and the
// other languages.
import { chromium } from "playwright";
import { launchOptions } from "./browser-launch.mjs";
import assert from "node:assert/strict";

const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8787";
const work = (id, isShort, place, score) => ({
  workId: id,
  title: "Artwork " + id,
  channelName: "Creator " + id,
  bookmarkCount: score,
  repostCount: 0,
  periodBookmarkCount: score,
  isShort,
  ...(place ? { rankingPlace: place } : {}),
  thumbnailUrl: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg",
  youtubeUrl: "https://www.youtube.com/watch?v=" + id,
});
// The weekly ranking: L2 and L3 tie, the work between L3 and L5 is left out.
const landscape = [
  work("landscape01", false, 1, 30),
  work("landscape02", false, 2, 20),
  work("landscape03", false, 2, 20),
  work("landscape05", false, 5, 4),
];
const portrait = [
  work("portrait001", true, 1, 9),
  work("portrait002", true, 2, 3),
];

const app = await chromium.launch(launchOptions());
try {
  const context = await app.newContext({
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
  });
  const page = await context.newPage();
  const asked = [];
  let portraitEmpty = false;
  await page.route("**/api/community?**", async (route) => {
    const query = new URL(route.request().url()).searchParams;
    asked.push(query.get("view") + ":" + query.get("side"));
    const side = query.get("side");
    const works =
      query.get("view") === "latest"
        ? []
        : side === "portrait"
          ? portraitEmpty
            ? []
            : portrait
          : landscape;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ side, works }),
    });
  });
  await page.route("https://i.ytimg.com/**", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  const badges = () =>
    page.locator(".community-card .rank-badge").allTextContents();
  const pressed = async () =>
    page
      .locator("[data-community-side]")
      .evaluateAll((els) =>
        els.map(
          (el) =>
            el.dataset.communitySide + "=" + el.getAttribute("aria-pressed"),
        ),
      );
  const cards = (n) =>
    page.waitForFunction(
      (count) =>
        document.querySelectorAll("[data-community-gallery] .community-card")
          .length === count,
      n,
    );

  await page.goto(base + "/community/?lang=ja", {
    waitUntil: "domcontentloaded",
  });
  // Landscape first, in the app's words.
  assert.deepEqual(await pressed(), ["landscape=true", "portrait=false"]);
  assert.deepEqual(
    await page.locator("[data-community-side]").allTextContents(),
    ["横画面", "縦画面"],
  );
  assert.equal(
    await page.locator(".community-sides").getAttribute("aria-label"),
    "画面の向き",
  );
  // The latest list asks for the landscape side.
  await page.waitForFunction(() =>
    document.querySelector(".community-live-message"),
  );
  assert.ok(asked.includes("latest:landscape"), asked.join(","));
  // An empty side says which side is empty and offers the other side.
  assert.equal(
    (await page.locator(".community-live-message").first().innerText()).split(
      "\n",
    )[0],
    "この一覧に横画面の作品はありません",
  );
  assert.equal(
    await page.locator("[data-community-other-side]").innerText(),
    "縦画面の作品を見る",
  );

  // Ranking opens the metric switch and the bookmark periods under it;
  // the weekly ranking shows the backend's places within the side.
  await page.locator('[data-community-mode="ranking"]').click();
  await page.locator('[data-community-tab="weekly"]').click();
  await cards(4);
  assert.deepEqual(await badges(), ["1", "2", "2", "5"]);
  assert.equal(asked.at(-1), "weekly:landscape");
  // The hierarchy: New / Ranking on top, the metric switch under Ranking,
  // and the periods only on the bookmark side. The recommendation side
  // asks for the all-time reposts view and says so instead of periods.
  assert.deepEqual(
    await page.locator("[data-community-mode]").allTextContents(),
    ["新着", "ランキング"],
  );
  assert.deepEqual(
    await page.locator("[data-community-metric]").allTextContents(),
    ["ブックマーク数", "おすすめ数"],
  );
  await page.locator('[data-community-metric="reposts"]').click();
  await cards(4);
  assert.equal(asked.at(-1), "reposts:landscape");
  assert.equal(
    await page.locator(".community-tabs--period").isHidden(),
    true,
  );
  assert.equal(
    await page.locator(".community-ranking-cumulative").innerText(),
    "おすすめ数は累計のみです。",
  );
  await page.locator('[data-community-metric="bookmarks"]').click();
  await cards(4);
  assert.equal(asked.at(-1), "weekly:landscape");
  assert.equal(
    await page.locator(".community-tabs--period").isVisible(),
    true,
  );
  await page.locator('[data-community-mode="latest"]').click();
  await page.waitForFunction(() =>
    document.querySelector(".community-live-message"),
  );
  assert.equal(
    await page.locator(".community-ranking-controls").isHidden(),
    true,
  );
  await page.locator('[data-community-mode="ranking"]').click();
  await cards(4);
  assert.equal(asked.at(-1), "weekly:landscape");

  // The portrait side: its own works and places, and the choice is kept.
  await page.locator('[data-community-side="portrait"]').click();
  await cards(2);
  assert.deepEqual(await badges(), ["1", "2"]);
  assert.equal(asked.at(-1), "weekly:portrait");
  assert.deepEqual(await pressed(), ["landscape=false", "portrait=true"]);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("niarim.community.side")),
    "portrait",
  );
  assert.ok(
    !(await page.locator("[data-community-gallery]").innerText()).includes(
      "landscape01",
    ),
  );

  // An empty portrait side offers the landscape works, and the button moves
  // the list there with the focus on the switch.
  portraitEmpty = true;
  await page.locator('[data-community-tab="daily"]').click();
  await page.waitForFunction(() =>
    document.querySelector("[data-community-other-side]"),
  );
  assert.match(
    await page.locator(".community-live-message").first().innerText(),
    /この一覧に縦画面の作品はありません/,
  );
  await page.locator("[data-community-other-side]").click();
  await cards(4);
  assert.equal(asked.at(-1), "daily:landscape");
  assert.equal(
    await page.evaluate(() => document.activeElement?.dataset.communitySide),
    "landscape",
  );
  portraitEmpty = false;

  // Without places from the backend the works are numbered in order.
  await page.unroute("**/api/community?**");
  await page.route("**/api/community?**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        works: landscape.map(({ rankingPlace, ...rest }) => rest),
      }),
    }),
  );
  await page.locator('[data-community-tab="monthly"]').click();
  await cards(4);
  assert.deepEqual(await badges(), ["1", "2", "3", "4"]);

  // A visit later starts on the side chosen last, in another language.
  await page.unroute("**/api/community?**");
  const later = [];
  await page.route("**/api/community?**", (route) => {
    const query = new URL(route.request().url()).searchParams;
    later.push(query.get("side"));
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ works: [] }),
    });
  });
  await page.locator('[data-community-side="portrait"]').click();
  await page.goto(base + "/community/?lang=en", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() =>
    document.querySelector("[data-community-other-side]"),
  );
  assert.equal(later.at(-1), "portrait");
  assert.deepEqual(await pressed(), ["landscape=false", "portrait=true"]);
  assert.deepEqual(
    await page.locator("[data-community-side]").allTextContents(),
    ["Landscape", "Portrait"],
  );
  assert.equal(
    await page.locator("[data-community-other-side]").innerText(),
    "See landscape works",
  );
  for (const [lang, landscapeLabel, other] of [
    ["fr", "Horizontal", "Voir les œuvres horizontales"],
    ["ko", "가로 화면", "가로 화면 작품 보기"],
    ["zh-Hans", "横屏", "查看横屏作品"],
    ["zh-Hant", "橫向", "查看橫向作品"],
    ["es", "Horizontal", "Ver obras horizontales"],
  ]) {
    await page.goto(base + "/community/?lang=" + lang, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() =>
      document.querySelector("[data-community-other-side]"),
    );
    assert.equal(
      await page.locator('[data-community-side="landscape"]').innerText(),
      landscapeLabel,
      lang,
    );
    assert.equal(
      await page.locator("[data-community-other-side]").innerText(),
      other,
      lang,
    );
  }
  console.log("Community side switch browser checks passed", {
    requests: asked.length + later.length,
  });
} finally {
  await app.close();
}

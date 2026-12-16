import test from "node:test";
import assert from "node:assert/strict";
import { handleCommunityFeed } from "../src/community-feed.js";

const env = {
  NIARIM_PUBLIC_API_BASE_URL:
    "https://example.lambda-url.ap-northeast-1.on.aws/",
};
const valid = {
  workId: "dQw4w9WgXcQ",
  title: "Original animation",
  channelName: "Creator",
  thumbnailUrl: "https://unsafe.example.invalid/phish",
  youtubeUrl: "javascript:alert(1)",
  bookmarkCount: 21,
  repostCount: 7,
  isNiarimPublished: true,
};
test("latest uses app endpoint and excludes unsafe upstream URLs", async () => {
  let endpoint = "";
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=latest"),
    env,
    async (url) => {
      endpoint = url;
      return new Response(JSON.stringify({ works: [valid] }), { status: 200 });
    },
  );
  assert.equal(res.status, 200);
  assert.match(endpoint, /\/works\/latest\?limit=9$/);
  const obj = await res.json();
  assert.equal(obj.works.length, 1);
  assert.equal(obj.works[0].title, valid.title);
  assert.equal(obj.works[0].repostCount, 7);
  assert.match(
    obj.works[0].youtubeUrl,
    /^https:\/\/www\.youtube\.com\/watch\?v=/,
  );
  assert.match(obj.works[0].thumbnailUrl, /^https:\/\/i\.ytimg\.com\/vi\//);
});
test("missing or invalid repost totals display as zero", async () => {
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community"),
    env,
    async () => {
      return Response.json({
        works: [
          { ...valid, repostCount: undefined },
          { ...valid, repostCount: -1 },
        ],
      });
    },
  );
  assert.deepEqual(
    (await res.json()).works.map((work) => work.repostCount),
    [0, 0],
  );
});
test("overall ranking uses the same bookmarks endpoint as Flutter", async () => {
  let endpoint = "";
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=overall"),
    env,
    async (url) => {
      endpoint = url;
      return Response.json({ works: [valid] });
    },
  );
  assert.match(endpoint, /\/ranking\/bookmarks\?limit=9$/);
  assert.equal((await res.json()).works.length, 1);
  assert.equal(res.headers.get("cache-control"), "no-store");
});
test("repost ranking uses the app's cumulative repost endpoint and metric", async () => {
  let endpoint = "";
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=reposts"),
    env,
    async (url) => {
      endpoint = url;
      return Response.json({
        period: "reposts",
        metric: "reposts",
        works: [valid],
      });
    },
  );
  assert.ok(endpoint.endsWith("/ranking/reposts?limit=9"), endpoint);
  const body = await res.json();
  assert.equal(body.view, "reposts");
  assert.equal(body.metric, "reposts");
  assert.equal(body.works[0].repostCount, 7);
  assert.equal(body.works[0].bookmarkCount, 21);
});
test("daily, weekly, monthly and yearly use the app's real period ranking", async () => {
  for (const view of ["daily", "weekly", "monthly", "yearly"]) {
    let called = "";
    const res = await handleCommunityFeed(
      new Request("https://test.example/api/community?view=" + view),
      env,
      async (url) => {
        called = url;
        return Response.json({
          period: view,
          metric: "periodBookmarks",
          windowId: "20261109",
          works: [{ ...valid, periodBookmarkCount: 5 }],
        });
      },
    );
    assert.match(called, new RegExp("/ranking/" + view + "\\?limit=9$"));
    const body = await res.json();
    assert.equal(body.unavailableReason, null);
    assert.equal(body.metric, "periodBookmarks");
    assert.equal(body.works[0].periodBookmarkCount, 5);
    assert.equal(body.works[0].bookmarkCount, 21);
    assert.equal(body.works[0].repostCount, 7);
  }
});
test("repost periods use the period ranking with metric=reposts", async () => {
  for (const period of ["daily", "weekly", "monthly", "yearly"]) {
    let called = "";
    const res = await handleCommunityFeed(
      new Request(
        "https://test.example/api/community?view=reposts-" + period,
      ),
      env,
      async (url) => {
        called = url;
        return Response.json({
          period,
          metric: "periodReposts",
          windowId: "20261109",
          works: [{ ...valid, periodRepostCount: 3 }],
        });
      },
    );
    assert.match(
      called,
      new RegExp("/ranking/" + period + "\\?metric=reposts&limit=9$"),
    );
    const body = await res.json();
    assert.equal(body.metric, "periodReposts");
    assert.equal(body.works[0].periodRepostCount, 3);
  }
});
test("period not implemented is never substituted with made-up ranking", async () => {
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=daily"),
    env,
    async () =>
      Response.json({
        works: [],
        unavailableReason: "BOOKMARK_PERIOD_NOT_IMPLEMENTED",
      }),
  );
  assert.deepEqual((await res.json()).works, []);
});
test("invalid view and missing configuration fail closed", async () => {
  const a = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=made-up"),
    env,
    async () => Response.json({ works: [valid] }),
  );
  const b = await handleCommunityFeed(
    new Request("https://test.example/api/community"),
    {},
    async () => Response.json({ works: [valid] }),
  );
  assert.equal(a.status, 400);
  assert.equal(b.status, 503);
});
test("hidden/unavailable works never expose private titles", async () => {
  const r = await handleCommunityFeed(
    new Request("https://test.example/api/community"),
    env,
    async () =>
      Response.json({
        works: [
          valid,
          { ...valid, isNiarimPublished: false, title: "Private" },
          { ...valid, isUnavailable: true, title: "Unavailable" },
        ],
      }),
  );
  const obj = await r.json();
  assert.equal(obj.works.length, 1);
  assert.equal(obj.works[0].title, "Original animation");
});

test("ranking visibility proxy does not disclose private metadata and disables caching", async () => {
  let endpoint = "";
  const res = await handleCommunityFeed(
    new Request(
      "https://test.example/api/community?ids=aaaaaaaaaaa%2Cbbbbbbbbbbb",
    ),
    env,
    async (url) => {
      endpoint = url;
      return Response.json({
        visibility: { aaaaaaaaaaa: true, bbbbbbbbbbb: false },
        title: "private leaked title",
        thumbnailUrl: "private image",
      });
    },
  );
  assert.equal(res.status, 200);
  assert.match(
    endpoint,
    /\/ranking\/visibility\?ids=aaaaaaaaaaa%2Cbbbbbbbbbbb$/,
  );
  const obj = await res.json();
  assert.deepEqual(obj, {
    visibility: { aaaaaaaaaaa: true, bbbbbbbbbbb: false },
  });
  assert.ok(!JSON.stringify(obj).includes("private leaked title"));
  assert.equal(res.headers.get("cache-control"), "no-store");
});
test("visibility query rejects malformed identifiers and keeps hidden IDs indistinguishable", async () => {
  const malformed = await handleCommunityFeed(
    new Request("https://test.example/api/community?ids=../secret"),
    env,
    async () => {
      throw Error("should not request backend");
    },
  );
  assert.equal(malformed.status, 400);
  let id = "ccccccccccc";
  const missing = await handleCommunityFeed(
    new Request("https://test.example/api/community?ids=" + id),
    env,
    async () => Response.json({ visibility: {} }),
  );
  assert.deepEqual(await missing.json(), { visibility: { [id]: false } });
});

test("playback click preflight checks backend status and never leaks metadata", async () => {
  let endpoint = "";
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?playbackId=aaaaaaaaaaa"),
    env,
    async (url) => {
      endpoint = url;
      return Response.json({
        status: "private",
        title: "HIDDEN TITLE",
        thumbnailUrl: "secret",
      });
    },
  );
  assert.match(endpoint, /\/works\/aaaaaaaaaaa\/playback-status$/);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.deepEqual(await res.json(), { status: "private" });
});
test("playback click preflight refuses invalid IDs and malformed backend replies", async () => {
  const invalid = await handleCommunityFeed(
    new Request("https://test.example/api/community?playbackId=..%2Fprivate"),
    env,
    async () => {
      throw Error("must not query upstream");
    },
  );
  assert.equal(invalid.status, 400);
  const malformed = await handleCommunityFeed(
    new Request("https://test.example/api/community?playbackId=aaaaaaaaaaa"),
    env,
    async () => Response.json({ status: "available", title: "wrong" }),
  );
  assert.equal(malformed.status, 200);
  assert.deepEqual(await malformed.json(), { status: "available" });
  const bad = await handleCommunityFeed(
    new Request("https://test.example/api/community?playbackId=aaaaaaaaaaa"),
    env,
    async () => Response.json({ status: "unexpected" }),
  );
  assert.equal(bad.status, 502);
});

test("a side narrows each list the app's way and keeps the backend's places", async () => {
  for (const [view, path] of [
    ["latest", "/works/latest"],
    ["overall", "/ranking/bookmarks"],
    ["reposts", "/ranking/reposts"],
    ["weekly", "/ranking/weekly"],
  ]) {
    let endpoint = "";
    const res = await handleCommunityFeed(
      new Request(
        "https://test.example/api/community?view=" + view + "&side=portrait",
      ),
      env,
      async (url) => {
        endpoint = url;
        return Response.json({
          side: "portrait",
          works: [
            { ...valid, workId: "aaaaaaaaaaa", isShort: true, rankingPlace: 1 },
            { ...valid, workId: "bbbbbbbbbbb", isShort: true, rankingPlace: 1 },
            { ...valid, workId: "ccccccccccc", isShort: true, rankingPlace: 3 },
          ],
        });
      },
    );
    assert.equal(res.status, 200);
    assert.ok(
      endpoint.endsWith(path + "?limit=9&side=portrait"),
      view + ": " + endpoint,
    );
    const body = await res.json();
    assert.equal(body.side, "portrait");
    assert.deepEqual(
      body.works.map((work) => [work.workId, work.isShort, work.rankingPlace]),
      [
        ["aaaaaaaaaaa", true, 1],
        ["bbbbbbbbbbb", true, 1],
        ["ccccccccccc", true, 3],
      ],
    );
  }
});

test("a backend that ignores the side only shows that side's works", async () => {
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=daily&side=landscape"),
    env,
    async () =>
      Response.json({
        works: [
          { ...valid, workId: "aaaaaaaaaaa", isShort: true },
          { ...valid, workId: "bbbbbbbbbbb", isShort: false },
          { ...valid, workId: "ccccccccccc" },
        ],
      }),
  );
  const body = await res.json();
  assert.deepEqual(
    body.works.map((work) => [work.workId, work.isShort, work.rankingPlace]),
    [
      ["bbbbbbbbbbb", false, null],
      ["ccccccccccc", false, null],
    ],
  );
});

test("places are whole numbers from 1 and the side is checked", async () => {
  const res = await handleCommunityFeed(
    new Request("https://test.example/api/community?view=daily"),
    env,
    async () =>
      Response.json({
        works: [
          { ...valid, rankingPlace: 0 },
          { ...valid, rankingPlace: 2.5 },
          { ...valid, rankingPlace: "4" },
          { ...valid, rankingPlace: 7 },
        ],
      }),
  );
  const body = await res.json();
  assert.equal(body.side, null);
  assert.deepEqual(
    body.works.map((work) => work.rankingPlace),
    [null, null, null, 7],
  );
  for (const query of [
    "view=daily&side=square",
    "view=latest&side=",
    "view=latest&side=PORTRAIT",
    "ids=aaaaaaaaaaa&side=portrait",
    "playbackId=aaaaaaaaaaa&side=landscape",
  ]) {
    const refused = await handleCommunityFeed(
      new Request("https://test.example/api/community?" + query),
      env,
      async () => {
        throw Error("must not query upstream");
      },
    );
    assert.equal(refused.status, 400, query);
  }
});

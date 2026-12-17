import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import worker, { MTA_STS_POLICY } from "../workers/mta-sts/src/worker.js";

const POLICY_URL =
  "https://mta-sts.miranima-studio.com/.well-known/mta-sts.txt";

test("policy body is the testing policy with a trailing newline", () => {
  assert.equal(
    MTA_STS_POLICY,
    "version: STSv1\n" +
      "mode: testing\n" +
      "mx: miranima-mail.sakura.ne.jp\n" +
      "max_age: 86400\n",
  );
});

test("GET on the policy path returns the policy as text/plain", async () => {
  const response = await worker.fetch(new Request(POLICY_URL));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "text/plain");
  assert.equal(
    response.headers.get("Content-Length"),
    String(new TextEncoder().encode(MTA_STS_POLICY).length),
  );
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.match(
    response.headers.get("Strict-Transport-Security"),
    /^max-age=\d+/,
  );
  assert.equal(await response.text(), MTA_STS_POLICY);
});

test("HEAD returns the same headers without a body", async () => {
  const response = await worker.fetch(
    new Request(POLICY_URL, { method: "HEAD" }),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "text/plain");
  assert.equal(
    response.headers.get("Content-Length"),
    String(new TextEncoder().encode(MTA_STS_POLICY).length),
  );
  assert.equal(await response.text(), "");
});

test("other paths are 404 and other methods are 405", async () => {
  for (const path of [
    "/",
    "/.well-known/",
    "/.well-known/mta-sts.txt/",
    "/.well-known/security.txt",
    "/MTA-STS.txt",
  ]) {
    const response = await worker.fetch(
      new Request("https://mta-sts.miranima-studio.com" + path),
    );
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("Content-Type"), "text/plain");
  }
  const posted = await worker.fetch(
    new Request(POLICY_URL, { method: "POST", body: "x" }),
  );
  assert.equal(posted.status, 405);
  assert.equal(posted.headers.get("Allow"), "GET, HEAD");
});

test("wrangler config stays a separate worker from the site worker", () => {
  const config = readFileSync(
    new URL("../workers/mta-sts/wrangler.jsonc", import.meta.url),
    "utf8",
  );
  assert.match(config, /"name": "mta-sts"/);
  assert.match(config, /"main": "src\/worker\.js"/);
  assert.doesNotMatch(config, /"name": "niarim-web"/);
  // ルート割当は DNS 登録とセットでダッシュボードから行う（README 参照）。
  assert.doesNotMatch(config, /"routes"\s*:/);
});

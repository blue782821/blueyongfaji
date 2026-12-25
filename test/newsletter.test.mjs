import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index.mjs";
import { handleNewsletter } from "../worker/newsletter.mjs";
import { memoryD1 } from "./helpers/d1.mjs";

const SITE = "https://site.example";
const TEN_MINUTES = 10 * 60 * 1000;

function subscribeRequest(body, { ip = "203.0.113.5", headers = {}, method = "POST" } = {}) {
  return new Request(`${SITE}/api/newsletter`, {
    method,
    headers: { "content-type": "application/json", origin: SITE, "cf-connecting-ip": ip, ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
}

function setup() {
  const DB = memoryD1();
  const env = { DB, ASSETS: { fetch: async () => new Response("靜態頁", { status: 200 }) } };
  let clock = 1_000_000;
  return {
    env,
    post: (body, options) => worker.fetch(subscribeRequest(body, options), env),
    // 可以調時間的版本：直接呼叫處理函式，時鐘由測試控制
    postAt: (body, options) => handleNewsletter(subscribeRequest(body, options), env, { now: () => clock }),
    wait: (ms) => { clock += ms; },
    subscribers: () => DB.rows("select email, source, created_at from subscribers order by id"),
    rateRows: () => DB.rows("select * from rate_limits"),
  };
}

test("訂閱成功：資料庫多一筆，記下信箱、來源頁和時間", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "Reader@Example.com", source: "case:meeting-notes" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  const rows = subscribers();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, "reader@example.com");
  assert.equal(rows[0].source, "case:meeting-notes");
  assert.match(rows[0].created_at, /^\d{4}-\d{2}-\d{2}T/);
});

test("欄位跟舊站的訂閱表一樣：id、email、source、created_at", async () => {
  const { env } = setup();
  const columns = env.DB.rows("pragma table_info(subscribers)").map((column) => column.name);
  assert.deepEqual(columns, ["id", "email", "source", "created_at"]);
});

test("同一個信箱再訂一次：不會多一筆，回應跟第一次一模一樣", async () => {
  const { post, subscribers } = setup();
  const first = await post({ email: "reader@example.com", source: "home" });
  const second = await post({ email: " READER@example.com ", source: "newsletter" });
  assert.equal(subscribers().length, 1);
  assert.equal(second.status, first.status);
  assert.equal(await second.text(), await first.text());
});

for (const [label, email] of [
  ["沒有 @", "not-an-email"],
  ["空白", "   "],
  ["沒填", undefined],
  ["不是文字", 12345],
  ["中間有空格", "a b@example.com"],
  ["超過 254 個字", `${"a".repeat(250)}@example.com`],
]) {
  test(`格式不對的信箱被拒絕：${label}`, async () => {
    const { post, subscribers } = setup();
    const response = await post({ email, source: "home" });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).ok, false);
    assert.equal(subscribers().length, 0);
  });
}

test("不是 JSON 的內容被拒絕", async () => {
  const { post, subscribers } = setup();
  assert.equal((await post("email=a@example.com")).status, 400);
  assert.equal(subscribers().length, 0);
});

test("沒標明是 JSON 的請求被拒絕（別的網站用一般表單送不進來）", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "a@example.com" }, { headers: { "content-type": "text/plain" } });
  assert.equal(response.status, 415);
  assert.equal(subscribers().length, 0);
});

test("超長的內容被拒絕，不會存進資料庫", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "a@example.com", source: "x".repeat(5000) });
  assert.equal(response.status, 413);
  assert.equal(subscribers().length, 0);
});

test("長度上限算的是位元組：1000 個中文字（3000 位元組）也被拒絕", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "a@example.com", source: "字".repeat(1000) });
  assert.equal(response.status, 413);
  assert.equal(subscribers().length, 0);
});

test("來源頁太長會被截短，不會整段存進去", async () => {
  const { post, subscribers } = setup();
  await post({ email: "a@example.com", source: "x".repeat(200) });
  assert.equal(subscribers()[0].source.length, 80);
});

test("機器人填了隱藏欄位：假裝成功，但不存", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "bot@example.com", website: "http://spam.example", source: "home" });
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(subscribers().length, 0);
});

test("同一來源 10 分鐘內送第 9 次被擋；別的來源不受影響", async () => {
  const { post, subscribers } = setup();
  for (let i = 0; i < 8; i += 1) {
    assert.equal((await post({ email: `reader${i}@example.com` })).status, 200);
  }
  const blocked = await post({ email: "reader9@example.com" });
  assert.equal(blocked.status, 429);
  assert.equal(subscribers().length, 8);
  assert.equal((await post({ email: "other@example.com" }, { ip: "198.51.100.7" })).status, 200);
});

test("還差 1 毫秒滿 10 分鐘仍然被擋，滿 10 分鐘就能再送", async () => {
  const { postAt, wait, subscribers } = setup();
  for (let i = 0; i < 8; i += 1) await postAt({ email: `reader${i}@example.com` });
  wait(TEN_MINUTES - 1);
  assert.equal((await postAt({ email: "late@example.com" })).status, 429);
  wait(1);
  assert.equal((await postAt({ email: "late@example.com" })).status, 200);
  assert.equal(subscribers().length, 9);
});

test("時段過了的計數會被清掉，不會一直留著", async () => {
  const { postAt, wait, rateRows } = setup();
  await postAt({ email: "a@example.com" }, { ip: "203.0.113.5" });
  wait(TEN_MINUTES);
  await postAt({ email: "b@example.com" }, { ip: "198.51.100.7" });
  assert.equal(rateRows().length, 1);
});

test("資料庫裡不存訪客的 IP 原文", async () => {
  const { env, post, rateRows } = setup();
  await post({ email: "a@example.com" }, { ip: "203.0.113.5" });
  const dump = JSON.stringify([env.DB.rows("select * from subscribers"), rateRows()]);
  assert.ok(!dump.includes("203.0.113.5"), dump);
});

test("別的網站不能代替讀者送出訂閱", async () => {
  const { post, subscribers } = setup();
  const response = await post({ email: "a@example.com" }, { headers: { origin: "https://evil.example" } });
  assert.equal(response.status, 403);
  assert.equal(subscribers().length, 0);
});

test("只收 POST；沒有任何方法能把名單讀出來", async () => {
  const { post } = setup();
  await post({ email: "secret-reader@example.com" });
  for (const method of ["GET", "PUT", "DELETE", "PATCH"]) {
    const response = await post(null, { method });
    assert.equal(response.status, 405);
    assert.ok(!(await response.text()).includes("secret-reader"));
  }
});

test("其他網址照常交給靜態檔", async () => {
  const { env } = setup();
  const response = await worker.fetch(new Request(`${SITE}/cases/a`), env);
  assert.equal(await response.text(), "靜態頁");
});

test("資料庫壞掉時回 500，不把錯誤細節給讀者", async (t) => {
  const { env, post } = setup();
  t.mock.method(console, "error", () => {});
  env.DB = { prepare: () => { throw new Error("D1 內部錯誤 secret-detail"); } };
  const response = await post({ email: "a@example.com" });
  assert.equal(response.status, 500);
  assert.ok(!(await response.text()).includes("secret-detail"));
});

test("訂閱表單的輸入框有給螢幕閱讀器念的名稱，並送到本站的訂閱網址", async () => {
  const form = await readFile(new URL("../src/components/NewsletterForm.tsx", import.meta.url), "utf8");
  assert.match(form, /type="email"[\s\S]*?aria-label="電子郵件"/);
  assert.match(form, /fetch\("\/api\/newsletter"/);
});

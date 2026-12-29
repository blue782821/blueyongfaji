import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index.mjs";
import { handleConfirm } from "../worker/confirm.mjs";
import { handleNewsletter } from "../worker/newsletter.mjs";
import { memoryD1 } from "./helpers/d1.mjs";

const SITE = "https://site.example";
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const TEN_MINUTES = 10 * 60 * 1000;

const linkIn = (email) => email.text.match(/https:\S+token=[0-9a-f]{64}/)[0];

afterEach(() => mock.restoreAll());

function subscribeRequest(body, { ip = "203.0.113.5", headers = {}, method = "POST" } = {}) {
  return new Request(`${SITE}/api/newsletter`, {
    method,
    headers: { "content-type": "application/json", origin: SITE, "cf-connecting-ip": ip, ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
}

// 假的 Resend：記下每次呼叫，不會真的寄信。fail(方法, 路徑開頭) 可以讓某種呼叫失敗。
function fakeResend() {
  const calls = [];
  const failing = [];
  return {
    calls,
    emails: () => calls.filter((call) => call.path === "/emails").map((call) => call.body),
    fail: (method, prefix) => failing.push([method, prefix]),
    recover: () => failing.splice(0),
    fetch: async (url, { method, headers, body }) => {
      const path = decodeURIComponent(new URL(url).pathname);
      const failed = failing.some(([m, prefix]) => m === method && path.startsWith(prefix));
      if (!failed) calls.push({ method, path, headers, body: body && JSON.parse(body) });
      return Response.json({}, { status: failed ? 429 : 200 });
    },
  };
}

function setup() {
  const DB = memoryD1();
  const resend = fakeResend();
  mock.method(globalThis, "fetch", resend.fetch);
  const env = { DB, SITE_ORIGIN: SITE, NEWSLETTER_FROM: "Blue <hello@site.example>", RESEND_API_KEY: "test-key", RESEND_SEGMENT_ID: "segment-1", ASSETS: { fetch: async () => new Response("靜態頁", { status: 200 }) } };
  let clock = 1_000_000;
  return {
    env,
    resend,
    // 像讀者一樣打開信裡的連結：method 是 GET（打開）或 POST（按下按鈕）
    open: (url, method = "GET") => worker.fetch(new Request(url, { method }), env),
    confirmAt: (url) => handleConfirm(new Request(url, { method: "POST" }), env, { now: () => clock }),
    confirmations: () => DB.rows("select * from confirmations"),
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

test("訂閱後寄出一封確認信，這時還沒加進電子報名單", async () => {
  const { post, resend } = setup();
  await post({ email: "Reader@example.com", source: "home" });
  assert.equal(resend.calls.length, 1);
  const [email] = resend.emails();
  assert.deepEqual(email.to, ["reader@example.com"]);
  assert.equal(email.from, "Blue <hello@site.example>");
  assert.match(email.subject, /確認訂閱/);
  assert.ok(email.html.includes(linkIn(email)));
  // Resend 規定一定要帶 User-Agent，沒有會被拒絕
  assert.ok(resend.calls[0].headers["user-agent"]);
  assert.equal(resend.calls[0].headers.authorization, "Bearer test-key");
});

test("機器人和格式不對的信箱，不會寄出任何信", async () => {
  const { post, resend } = setup();
  await post({ email: "bot@example.com", website: "http://spam.example" });
  await post({ email: "not-an-email" });
  assert.equal(resend.calls.length, 0);
});

test("只打開確認連結不算確認（信箱的防毒系統會自動打開連結）", async () => {
  const { post, open, resend, confirmations } = setup();
  await post({ email: "reader@example.com" });
  const response = await open(linkIn(resend.emails()[0]));
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<form method="post"/);
  assert.equal(resend.calls.length, 1);
  assert.equal(confirmations()[0].confirmed_at, null);
});

test("按下確認：加進電子報名單、寄出歡迎信", async () => {
  const { post, open, resend, confirmations } = setup();
  await post({ email: "reader+a@example.com" });
  const response = await open(linkIn(resend.emails()[0]), "POST");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /訂閱成功/);
  assert.ok(confirmations()[0].confirmed_at > 0);
  assert.deepEqual(resend.calls.slice(1, 4).map(({ method, path }) => `${method} ${path}`), [
    "POST /contacts",
    "PATCH /contacts/reader+a@example.com",
    "POST /contacts/reader+a@example.com/segments/segment-1",
  ]);
  assert.equal(resend.calls[2].body.unsubscribed, false);
  const welcome = resend.emails()[1];
  assert.match(welcome.subject, /訂閱成功/);
  assert.equal(welcome.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
});

test("重複按確認：不會再寄一封歡迎信", async () => {
  const { post, open, resend } = setup();
  await post({ email: "reader@example.com" });
  const link = linkIn(resend.emails()[0]);
  await open(link, "POST");
  const before = resend.calls.length;
  assert.equal((await open(link, "POST")).status, 200);
  assert.equal(resend.calls.length, before);
});

test("加進名單失敗：不會記成已確認，讀者再按一次就能完成", async (t) => {
  const { post, open, resend, confirmations } = setup();
  t.mock.method(console, "error", () => {});
  await post({ email: "reader@example.com" });
  const link = linkIn(resend.emails()[0]);
  resend.fail("POST", "/contacts/");
  assert.equal((await open(link, "POST")).status, 503);
  assert.equal(confirmations()[0].confirmed_at, null);
  resend.recover();
  assert.equal((await open(link, "POST")).status, 200);
  assert.equal(resend.emails().length, 2);
});

test("歡迎信寄失敗：訂閱仍然算成功", async (t) => {
  const { post, open, resend, confirmations } = setup();
  t.mock.method(console, "error", () => {});
  await post({ email: "reader@example.com" });
  const link = linkIn(resend.emails()[0]);
  resend.fail("POST", "/emails");
  assert.equal((await open(link, "POST")).status, 200);
  assert.ok(confirmations()[0].confirmed_at > 0);
});

test("確認連結滿 7 天失效", async () => {
  const { postAt, confirmAt, wait, resend } = setup();
  await postAt({ email: "reader@example.com" });
  const link = linkIn(resend.emails()[0]);
  wait(7 * DAY);
  assert.equal((await confirmAt(link)).status, 400);
  assert.equal(resend.calls.length, 1);
});

test("亂猜或缺少代碼的連結不能用", async () => {
  const { open, resend } = setup();
  for (const query of ["", "?token=abc", `?token=${"0".repeat(64)}`]) {
    assert.equal((await open(`${SITE}/api/newsletter/confirm${query}`, "POST")).status, 400);
    assert.equal((await open(`${SITE}/api/newsletter/unsubscribe${query}`, "POST")).status, 400);
  }
  assert.equal(resend.calls.length, 0);
});

test("同一個信箱一小時內只寄一封確認信，滿一小時可以再寄", async () => {
  const { postAt, wait, resend } = setup();
  await postAt({ email: "reader@example.com" });
  wait(HOUR - 1);
  assert.equal((await postAt({ email: "reader@example.com" })).status, 200);
  assert.equal(resend.emails().length, 1);
  wait(1);
  await postAt({ email: "reader@example.com" });
  assert.equal(resend.emails().length, 2);
  assert.notEqual(linkIn(resend.emails()[0]), linkIn(resend.emails()[1]));
});

test("確認信寄失敗：告訴讀者，而且可以馬上重試；信箱已經存下來", async (t) => {
  const { post, resend, subscribers } = setup();
  t.mock.method(console, "error", () => {});
  resend.fail("POST", "/emails");
  assert.equal((await post({ email: "reader@example.com" })).status, 500);
  assert.equal(subscribers().length, 1);
  resend.recover();
  assert.equal((await post({ email: "reader@example.com" })).status, 200);
  assert.equal(resend.emails().length, 1);
});

test("還沒設定寄信密鑰：信箱存下來，但不會騙讀者說確認信寄了", async (t) => {
  const { env, post, resend, subscribers } = setup();
  t.mock.method(console, "error", () => {});
  delete env.RESEND_API_KEY;
  assert.equal((await post({ email: "reader@example.com" })).status, 500);
  assert.equal(subscribers().length, 1);
  assert.equal(resend.calls.length, 0);
});

test("歡迎信的退訂連結：打開不算，按下才退訂；之後可以重新訂閱", async () => {
  const { postAt, open, confirmAt, wait, resend } = setup();
  await postAt({ email: "reader@example.com" });
  await confirmAt(linkIn(resend.emails()[0]));
  const unsubscribe = linkIn(resend.emails()[1]);
  assert.match(unsubscribe, /\/api\/newsletter\/unsubscribe\?/);
  const before = resend.calls.length;
  const opened = await (await open(unsubscribe)).text();
  assert.ok(!opened.includes("<script>"));
  assert.equal(resend.calls.length, before);
  assert.equal((await open(unsubscribe, "POST")).status, 200);
  assert.deepEqual(resend.calls.at(-1).body, { unsubscribed: true });

  wait(HOUR);
  await postAt({ email: "reader@example.com" });
  assert.equal((await confirmAt(linkIn(resend.emails()[2]))).status, 200);
  assert.ok(resend.calls.some((call) => call.method === "PATCH" && call.body.unsubscribed === false));
});

test("資料庫裡沒有可以直接用的連結代碼", async () => {
  const { env, post, resend } = setup();
  await post({ email: "reader@example.com" });
  const token = linkIn(resend.emails()[0]).split("token=")[1];
  assert.ok(!JSON.stringify(env.DB.rows("select * from confirmations")).includes(token));
});

// 新訂閱通知：有人按下確認後，寄一封信告訴站長，只說人數
const OWNER = "owner@site.example";

function setupWithNotice() {
  const site = setup();
  site.env.NEWSLETTER_NOTIFY_TO = OWNER;
  let sent = 0;
  return {
    ...site,
    notices: () => site.resend.emails().filter((email) => email.to[0] === OWNER),
    // 一位新讀者從送出表單到按下確認；每人用不同 IP，避開表單的限流
    join: async (email) => {
      sent += 1;
      await site.postAt({ email }, { ip: `198.51.100.${sent}` });
      const link = linkIn(site.resend.emails().findLast((mail) => mail.to[0] === email));
      return { link, response: await site.confirmAt(link) };
    },
  };
}

test("有人確認訂閱：通知站長累計人數，信裡沒有讀者的信箱", async () => {
  const { join, notices } = setupWithNotice();
  await join("first-reader@example.com");
  await join("second-reader@example.com");
  assert.equal(notices().length, 2);
  assert.match(notices()[0].subject, /累計 1 位/);
  assert.match(notices()[1].subject, /累計 2 位/);
  assert.ok(!JSON.stringify(notices()).includes("reader@example.com"));
});

test("只送出表單、還沒確認：不通知站長", async () => {
  const { postAt, notices } = setupWithNotice();
  await postAt({ email: "reader@example.com" });
  assert.equal(notices().length, 0);
});

test("重複按確認：站長只收到一封通知", async () => {
  const { join, confirmAt, notices } = setupWithNotice();
  const { link } = await join("reader@example.com");
  await confirmAt(link);
  assert.equal(notices().length, 1);
});

test("一天最多通知 10 封，台北時間換日後重新計算", async () => {
  const { join, wait, notices } = setupWithNotice();
  for (let i = 0; i < 11; i += 1) await join(`reader${i}@example.com`);
  assert.equal(notices().length, 10);
  assert.match(notices()[9].text, /今天不再通知/);
  assert.ok(!notices()[8].text.includes("今天不再通知"));
  // 測試時鐘從台北時間 1970-01-01 08:16:40 開始，15 小時 43 分 20 秒後是隔天 00:00
  wait((15 * 3600 + 43 * 60 + 20) * 1000 - 1);
  await join("before-midnight@example.com");
  assert.equal(notices().length, 10);
  wait(1);
  await join("after-midnight@example.com");
  assert.equal(notices().length, 11);
  assert.match(notices()[10].subject, /累計 13 位/);
});

test("通知寄失敗：讀者照樣訂閱成功，也收到歡迎信", async (t) => {
  const { env, join, resend, notices } = setupWithNotice();
  t.mock.method(console, "error", () => {});
  const send = globalThis.fetch;
  t.mock.method(globalThis, "fetch", (url, init) =>
    init.body?.includes(OWNER) ? Promise.reject(new Error("斷線")) : send(url, init));
  const { response } = await join("reader@example.com");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /歡迎信正在路上/);
  assert.match(resend.emails().at(-1).subject, /訂閱成功/);
  assert.equal(notices().length, 0);
  assert.ok(env.DB.rows("select confirmed_at from confirmations")[0].confirmed_at > 0);
});

test("歡迎信寄失敗：還是會通知站長", async (t) => {
  const { join, notices } = setupWithNotice();
  t.mock.method(console, "error", () => {});
  const send = globalThis.fetch;
  t.mock.method(globalThis, "fetch", (url, init) =>
    init.headers["idempotency-key"]?.startsWith("welcome/") ? Promise.reject(new Error("斷線")) : send(url, init));
  await join("reader@example.com");
  assert.equal(notices().length, 1);
});

test("正式設定有填通知信箱，而且是網站自己的信箱（repo 是公開的，不放私人信箱）", async () => {
  const config = await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  assert.match(config, /"NEWSLETTER_NOTIFY_TO": "[^"@]+@blueyongfaji\.com"/);
});

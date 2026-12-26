import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { folderFetch } from "../scripts/site-check.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// 舊站的 6 條舊網址轉址（原本寫在 next.config.ts），搬到 Cloudflare 後一條都不能少。
const OLD_REDIRECTS = [
  ["/howtos", "/how-to"],
  ["/howtos/:slug", "/how-to/:slug"],
  ["/howto", "/how-to"],
  ["/howto/:slug", "/how-to/:slug"],
  ["/categories/:slug", "/category/:slug"],
  ["/rss.xml", "/feed.xml"],
];

test("舊網址轉址：6 條都在 _redirects 裡，而且是暫時轉址", async () => {
  const rules = (await read("public/_redirects"))
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.trim().split(/\s+/));
  for (const [from, to] of OLD_REDIRECTS) {
    assert.ok(rules.some(([a, b, code]) => a === from && b === to && code === "302"), `少了 ${from} → ${to}`);
  }
});

test("轉址檔：固定網址排在有 :參數 的規則前面（Cloudflare 的要求）", async () => {
  const sources = (await read("public/_redirects"))
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.trim().split(/\s+/)[0]);
  const firstDynamic = sources.findIndex((source) => /[:*]/.test(source));
  assert.ok(sources.slice(firstDynamic).every((source) => /[:*]/.test(source)), sources.join(" "));
});

test("Cloudflare 給的 workers.dev 網址不給搜尋引擎收錄", async () => {
  const headers = await read("public/_headers");
  assert.match(headers, /^https:\/\/:version\.:subdomain\.workers\.dev\/\*\n\s+X-Robots-Tag: noindex/m);
});

test("建置就是發布前關卡：內容檢查 → 測試 → 產生靜態檔 → 整站檢查，任何一步沒過就不會發布", async () => {
  const pkg = JSON.parse(await read("package.json"));
  assert.equal(pkg.scripts.build, "node scripts/content-check.mjs && npm test && next build && npm run check:site -- out --expect-origin https://blueyongfaji.com");
  assert.match(await read("next.config.ts"), /output: "export"/);
});

test("整站檢查可以直接讀輸出資料夾：網址對應方式跟 Cloudflare 一樣", async () => {
  const dir = await mkdtemp(join(tmpdir(), "out-"));
  await mkdir(join(dir, "cases"));
  await writeFile(join(dir, "index.html"), "<h1>首頁</h1>");
  await writeFile(join(dir, "cases", "a.html"), "<h1>案例</h1>");
  await writeFile(join(dir, "feed.xml"), "<rss/>");
  const get = folderFetch(dir);
  assert.equal(await (await get("http://x/")).text(), "<h1>首頁</h1>");
  assert.equal(await (await get("http://x/cases/a")).text(), "<h1>案例</h1>");
  assert.equal(await (await get("http://x/feed.xml")).text(), "<rss/>");
  assert.equal((await get("http://x/cases/none")).status, 404);
  // 不能讀到資料夾外面的檔案（%2f 是編碼過的斜線，不會先被網址正規化掉）
  await writeFile(join(dir, "..", "outside-secret.html"), "不該被讀到");
  assert.equal((await get("http://x/..%2foutside-secret")).status, 404);
});

test("每一頁都帶 Cloudflare Web Analytics，沒有其他追蹤碼", async () => {
  const layout = await read("src/app/layout.tsx");
  assert.match(layout, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  assert.doesNotMatch(layout, /googletagmanager|google-analytics|facebook\.net|hotjar|clarity\.ms/);
});

test("字型跟著套件打包，建置時不向 Google 下載（下載失敗會讓整個建置失敗）", async () => {
  const layout = await read("src/app/layout.tsx");
  assert.doesNotMatch(layout, /next\/font\/google/);
  assert.match(layout, /@fontsource-variable\/noto-sans-tc/);
  assert.match(layout, /@fontsource-variable\/noto-serif-tc/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { caseHaystack, matchesQuery } from "../src/lib/search.ts";

const cases = JSON.parse(await readFile(new URL("../data/cases.json", import.meta.url), "utf8"));
const searchIn = (items, query) => items.filter((item) => matchesQuery(caseHaystack(item), query)).map((item) => item.id);
const search = (query) => searchIn(cases, query);

// 只拿搬家當天就在站上的案例跟舊站比，之後新增文章不會讓這裡失敗。
const baseline = JSON.parse(await readFile(new URL("./baseline/2026-12-25.json", import.meta.url), "utf8"));
const oldPaths = new Set(baseline.pages.map((page) => page.path));
const oldCases = cases.filter((item) => oldPaths.has(`/cases/${item.id}`));

// 標準答案：2026-12-25 在舊站 yongfa-ji.apps.grok.bot/search?q=… 實際查到的篇數。
const OLD_SITE_RESULTS = [
  ["Claude", 9],
  ["會議", 1],
  ["n8n", 2],
  ["提示詞", 12],
  ["生活應用", 6],
  ["chatgpt", 7],
  ["不存在的字xyz", 0],
];

for (const [query, count] of OLD_SITE_RESULTS) {
  test(`搜尋「${query}」找到 ${count} 篇，跟舊站一樣`, () => {
    assert.equal(searchIn(oldCases, query).length, count);
  });
}

test("搜尋「會議」找到的就是會議記錄那一篇", () => {
  assert.deepEqual(searchIn(oldCases, "會議"), ["meeting-notes-to-action-items-prompt"]);
});

test("沒輸入或只有空白：不顯示任何結果", () => {
  assert.deepEqual(search(""), []);
  assert.deepEqual(search("   "), []);
});

test("前後空白和大小寫不影響結果", () => {
  assert.deepEqual(search("  CHATGPT "), search("chatgpt"));
});

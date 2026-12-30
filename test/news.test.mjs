import { test } from "node:test";
import assert from "node:assert/strict";
import { daysBetween, expiresAt, isFresh, newsDateLabel, taipeiDate, titleParts } from "../src/lib/news.ts";

// 台北時間 = UTC+8
const taipei = (text) => new Date(`${text}+08:00`);

test("台北日期：半夜 12 點就算新的一天，跟電腦設在哪個時區無關", () => {
  assert.equal(taipeiDate(taipei("2026-12-30T23:59:59")), "2026-12-30");
  assert.equal(taipeiDate(taipei("2026-12-31T00:00:00")), "2026-12-31");
  assert.equal(taipeiDate(new Date("2026-12-30T16:00:00Z")), "2026-12-31");
});

test("首頁快報：當天和滿 3 天都還在，第 4 天收起", () => {
  assert.equal(isFresh("2026-12-26", taipei("2026-12-26T09:00:00")), true);
  assert.equal(isFresh("2026-12-26", taipei("2026-12-29T23:59:00")), true);
  assert.equal(isFresh("2026-12-26", taipei("2026-12-30T00:00:00")), false);
});

test("首頁快報：跨年照樣算", () => {
  assert.equal(daysBetween("2026-12-30", "2027-01-02"), 3);
  assert.equal(isFresh("2026-12-30", taipei("2027-01-02T12:00:00")), true);
  assert.equal(isFresh("2026-12-30", taipei("2027-01-03T00:00:00")), false);
});

test("首頁快報：讀者的時鐘比快報慢一天時不會消失", () => {
  assert.equal(isFresh("2026-12-30", taipei("2026-12-29T23:00:00")), true);
});

test("過期的時間點：第 4 天的台北半夜 12 點", () => {
  assert.equal(expiresAt("2026-12-30"), taipei("2027-01-03T00:00:00").getTime());
});

test("日期顯示：月／日加星期", () => {
  assert.equal(newsDateLabel("2026-12-30"), "12/30（三）");
  assert.equal(newsDateLabel("2027-01-03"), "1/3（日）");
});

test("標題換行：逗號後面先斷，詞不會被拆開，字一個都不少", () => {
  const title = "Claude 桌面版停掉防詐測試，收集的資料會刪除";
  const phrases = titleParts(title);
  assert.equal(phrases.length, 2);
  assert.equal(phrases.flat().join(""), title);
  assert.ok(phrases[1].some((part) => part.includes("收集")), "「收集」要在同一段");
});

test("標題換行：產品名稱、價格、日期、引號不會斷在中間", () => {
  for (const [title, together] of [
    ["GPT-5.2 推出「深度研究」功能", ["GPT-5.2", "「深度"]],
    ["ChatGPT 每月 $20 降價", ["$20"]],
    ["免費試用到 12/30", ["12/30"]],
    ["新方案 3月上線", ["3月"]],
  ]) {
    const parts = titleParts(title).flat();
    assert.equal(parts.join(""), title);
    for (const word of together) assert.ok(parts.some((part) => part.includes(word)), `「${word}」被拆開：${parts.join("|")}`);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { daysBetween, expiresAt, isFresh, newsDateLabel, taipeiDate } from "../src/lib/news.ts";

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

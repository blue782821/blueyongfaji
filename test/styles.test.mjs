import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("手機上輸入框字級 16px 以上（iPhone 小於 16px 會自動放大畫面）", async () => {
  const css = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const inputRules = [...css.matchAll(/([^{}]*input[^{}]*)\{([^}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
  const base = inputRules.find((rule) => rule.selector.includes('input[type="email"]') && rule.body.includes("font-size"));
  assert.match(base?.body ?? "", /font-size:\s*max\(16px, 1em\)/, "輸入框的基本規則要保證至少 16px");
  // 其他針對輸入框的規則不能再把字級改小
  const smaller = inputRules.filter((rule) => /font-size:\s*(\d+(\.\d+)?)(px|rem|em)/.test(rule.body) && !rule.body.includes("max(16px"));
  assert.deepEqual(smaller.map((rule) => rule.selector), []);
});

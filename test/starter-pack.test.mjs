import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("新手包目前不賣也不預告：狀態是 hidden，沒有購買連結", () => {
  const pack = JSON.parse(read("data/starter-pack.json"));
  assert.equal(pack.status, "hidden");
  assert.equal(pack.portalyUrl, null);
});

test("狀態是 hidden 時，卡片整張不顯示", () => {
  assert.match(read("src/lib/content.ts"), /status === "hidden"\) return null/);
  assert.match(read("src/components/StarterPackCard.tsx"), /if \(!offer\) return null/);
});

test("新手包設定檔和版面程式都在 GitHub 的核可清單裡", () => {
  const owners = read(".github/CODEOWNERS");
  assert.match(owners, /^\/data\/starter-pack\.json\s+@blue782821$/m);
  assert.match(owners, /^\/src\/\s+@blue782821$/m);
});

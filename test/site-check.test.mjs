import { test } from "node:test";
import assert from "node:assert/strict";
import { buildBaseline, checkSite } from "../scripts/site-check.mjs";

// 一個假的小網站：兩頁文章、sitemap、RSS。每個測試改其中一個地方。
const OLD = "https://old.example";

function page({ title, h1, body, canonical }) {
  return `<!DOCTYPE html><html><head><title>${title}</title>
<link rel="canonical" href="${canonical}"/>
<script>window.x = "不該被當成內文的字"</script><style>.a{color:red}</style></head>
<body><nav><a href="/">首頁</a><a href="/cases/meeting-notes">會議記錄整理</a></nav><main><h1>${h1}</h1>${body}</main><footer>共 25 篇</footer></body></html>`;
}

function originalSite(origin) {
  return {
    "/": page({ title: "用法集", h1: "真實可用的 AI 用法", body: "<p>每天更新</p>", canonical: `${origin}/` }),
    "/cases/meeting-notes": page({
      title: "會議記錄整理｜用法集",
      h1: "會議記錄整理",
      body: `<h2>問題</h2><p>會議後<!-- -->沒人整理</p><ol><li>貼上逐字稿</li><li>請 AI 列出待辦 &amp; 負責人</li></ol>
<pre>你是會議助理，請整理：</pre><a href="https://www.reddit.com/r/x/comments/abc/">原始來源</a>`,
      canonical: `${origin}/cases/meeting-notes`,
    }),
    "/sitemap.xml": `<urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/cases/meeting-notes</loc></url></urlset>`,
    "/llms.txt": `# 用法集\n\n## 案例\n- 會議記錄整理（L1）: ${origin}/cases/meeting-notes\n`,
    "/feed.xml": `<rss><channel><item><link>${origin}/cases/meeting-notes</link></item></channel></rss>`,
  };
}

// 假的「新網站」：checkSite 只透過 fetch 看網站，所以換掉 fetch 就能測，不用真的開伺服器。
const baseUrl = "https://new.example";
let live; // 目前新網站回應的內容，測試各自改它

async function fakeFetch(url) {
  const path = new URL(url).pathname;
  const body = live[path];
  if (body === undefined) return new Response("not found", { status: 404 });
  return new Response(body, { status: 200 });
}

const baseline = () => buildBaseline(originalSite(OLD));
const run = () => checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch });

test("搬到新網域、內容一樣：沒有任何問題", async () => {
  live = originalSite(baseUrl);
  assert.deepEqual(await run(), []);
});

test("新網站多了內容不算問題", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace("</main>", "<p>為什麼選這篇：實測過</p></main>");
  assert.deepEqual(await run(), []);
});

test("掉了一頁：指出是哪一頁", async () => {
  live = originalSite(baseUrl);
  delete live["/cases/meeting-notes"];
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /\/cases\/meeting-notes/);
  assert.match(problems[0], /404/);
});

test("標題被改掉", async () => {
  live = originalSite(baseUrl);
  live["/"] = live["/"].replace("<title>用法集</title>", "<title>Untitled</title>");
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith("/ "), problems[0]);
  assert.match(problems[0], /標題/);
});

test("內文少了一個步驟：指出少了哪句", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace("<li>貼上逐字稿</li>", "");
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /\/cases\/meeting-notes/);
  assert.match(problems[0], /貼上逐字稿/);
});

test("提示詞不見了", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace("<pre>你是會議助理，請整理：</pre>", "");
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /你是會議助理/);
});

test("原始來源連結不見了", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace('href="https://www.reddit.com/r/x/comments/abc/"', 'href="#"');
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /reddit\.com\/r\/x\/comments\/abc/);
});

test("canonical 指到別頁", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace(`${baseUrl}/cases/meeting-notes"`, `${baseUrl}/"`);
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /canonical/);
});

test("canonical 還指著舊網域（要求新網域時）", async () => {
  live = originalSite(OLD);
  const problems = await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, expectOrigin: "https://new.example" });
  assert.ok(problems.some((p) => /canonical/.test(p) && p.includes(OLD)), problems.join("\n"));
  assert.ok(problems.some((p) => /sitemap/.test(p) && p.includes(OLD)), problems.join("\n"));
});

test("sitemap 少了一個網址", async () => {
  live = originalSite(baseUrl);
  live["/sitemap.xml"] = `<urlset><url><loc>${baseUrl}/</loc></url></urlset>`;
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /sitemap/);
  assert.match(problems[0], /\/cases\/meeting-notes/);
});

test("RSS 少了一篇", async () => {
  live = originalSite(baseUrl);
  live["/feed.xml"] = `<rss><channel></channel></rss>`;
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /feed/);
});

test("只記內文：導覽列、頁尾、script、style 的字不進基準", () => {
  const home = baseline().pages.find((p) => p.path === "/");
  assert.equal(home.h1, "真實可用的 AI 用法");
  assert.deepEqual(home.texts, ["真實可用的 AI 用法", "每天更新"]);
});

test("主標被拿掉：就算同樣的字還在導覽列也要抓到", async () => {
  live = originalSite(baseUrl);
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace("<h1>會議記錄整理</h1>", "");
  const problems = await run();
  assert.ok(problems.some((p) => /\/cases\/meeting-notes/.test(p) && /主標/.test(p)), problems.join("\n"));
});

test("一段字被拿掉：就算別段剛好包含同樣的字也要抓到", async () => {
  live = originalSite(baseUrl);
  live["/"] = live["/"].replace("<p>每天更新</p>", "<p>不是每天更新的網站</p>");
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /每天更新/);
});

test("只有數字變了不算問題（文章數會隨時間增加）", async () => {
  const files = originalSite(OLD);
  files["/"] = files["/"].replace("<p>每天更新</p>", "<p>全部 (25)</p>");
  live = originalSite(baseUrl);
  live["/"] = live["/"].replace("<p>每天更新</p>", "<p>全部 (26)</p>");
  assert.deepEqual(await checkSite({ baseline: buildBaseline(files), baseUrl, fetch: fakeFetch }), []);
});

test("sitemap 有重複的網址", async () => {
  live = originalSite(baseUrl);
  live["/sitemap.xml"] = live["/sitemap.xml"].replace("</urlset>", `<url><loc>${baseUrl}/</loc></url></urlset>`);
  const problems = await run();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /sitemap/);
  assert.match(problems[0], /重複/);
});

test("RSS 的連結包在 CDATA 裡也讀得到", () => {
  const files = originalSite(OLD);
  files["/feed.xml"] = `<rss><channel><item><title>x</title><link><![CDATA[${OLD}/cases/meeting-notes]]></link></item></channel></rss>`;
  assert.deepEqual(buildBaseline(files).feedPaths, ["/cases/meeting-notes"]);
});

test("網址裡有小數點的頁面也算頁面", () => {
  const files = originalSite(OLD);
  files["/tools/claude-3.5"] = page({ title: "Claude 3.5", h1: "Claude 3.5", body: "<p>介紹</p>", canonical: `${OLD}/tools/claude-3.5` });
  assert.ok(buildBaseline(files).pages.some((p) => p.path === "/tools/claude-3.5"));
});

test("要求的新網域多打一個斜線也一樣", async () => {
  live = originalSite("https://new.example");
  assert.deepEqual(await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, expectOrigin: "https://new.example/" }), []);
});

test("要求的新網域不是網址：直接報錯，不是默默跳過", async () => {
  live = originalSite(baseUrl);
  await assert.rejects(() => checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, expectOrigin: "new.example" }), /網址/);
});
test("網站連不上：每一頁都回報，不會當掉", async () => {
  const problems = await checkSite({
    baseline: baseline(),
    baseUrl,
    fetch: async () => {
      throw new Error("ECONNREFUSED");
    },
  });
  assert.ok(problems.length >= 2);
  assert.match(problems[0], /連不上/);
});

test("刻意改掉的文字，列在核可清單裡就不算問題；沒列到的照樣抓", async () => {
  live = originalSite(baseUrl);
  live["/"] = live["/"].replace("<p>每天更新</p>", "<p>每週更新</p>");
  live["/cases/meeting-notes"] = live["/cases/meeting-notes"].replace("<li>貼上逐字稿</li>", "");
  const accepted = [{ path: "/", text: "每天更新", reason: "改成每週更新" }];
  const problems = await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, accepted });
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /貼上逐字稿/);
});

test("核可清單裡用不到的項目要回報（避免清單越積越多）", async () => {
  live = originalSite(baseUrl);
  const accepted = [{ path: "/", text: "每天更新", reason: "已經改回來了" }];
  const problems = await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, accepted });
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /核可清單/);
});

test("llms.txt 少了一行：指出少了哪一行", async () => {
  live = originalSite(baseUrl);
  live["/llms.txt"] = "# 用法集\n\n## 案例\n";
  const problems = await run();
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /llms\.txt/);
  assert.match(problems[0], /會議記錄整理/);
});

test("llms.txt 不見了", async () => {
  live = originalSite(baseUrl);
  delete live["/llms.txt"];
  const problems = await run();
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /llms\.txt 回應 404/);
});

test("llms.txt 還指著舊網域（要求新網域時）", async () => {
  live = originalSite("https://new.example");
  live["/llms.txt"] = originalSite(OLD)["/llms.txt"];
  const problems = await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, expectOrigin: "https://new.example" });
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.ok(problems[0].includes("/llms.txt") && problems[0].includes(OLD), problems[0]);
});

test("核可清單指到的那一頁連不上：只回報連不上，不說清單沒用到", async () => {
  live = originalSite(baseUrl);
  delete live["/"];
  const accepted = [{ path: "/", text: "每天更新", reason: "改成每週更新" }];
  const problems = await checkSite({ baseline: baseline(), baseUrl, fetch: fakeFetch, accepted });
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /^\/ 回應 404/);
});

// 案例頁最後的推薦區：新增文章後會推薦別篇，這是正常的。
const withRecommendation = (files, card) => ({
  ...files,
  "/cases/meeting-notes": files["/cases/meeting-notes"].replace("</main>", `<section><h2>下一步推薦</h2>${card}</section></main>`),
});
const runWithRecommendation = (newSite) => {
  live = newSite;
  return checkSite({ baseline: buildBaseline(withRecommendation(originalSite(OLD), "<h3>舊的推薦</h3>")), baseUrl, fetch: fakeFetch });
};

test("案例頁的推薦換成新文章：不算問題", async () => {
  assert.deepEqual(await runWithRecommendation(withRecommendation(originalSite(baseUrl), "<h3>新的推薦</h3>")), []);
});

test("案例頁的推薦區變成空的：要抓到", async () => {
  const problems = await runWithRecommendation(withRecommendation(originalSite(baseUrl), ""));
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /下一步推薦/);
});

test("案例頁的推薦區整個不見：要抓到", async () => {
  const problems = await runWithRecommendation(originalSite(baseUrl));
  assert.ok(problems.some((p) => /下一步推薦/.test(p)), problems.join("\n"));
});

test("正文少了一段，就算推薦區剛好有同樣的字也要抓到", async () => {
  const site = withRecommendation(originalSite(baseUrl), "<h3>貼上逐字稿</h3>");
  site["/cases/meeting-notes"] = site["/cases/meeting-notes"].replace("<li>貼上逐字稿</li>", "");
  const problems = await runWithRecommendation(site);
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], /貼上逐字稿/);
});

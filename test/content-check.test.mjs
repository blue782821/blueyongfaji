import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkContent, loadContent } from "../scripts/content-check.mjs";

const SCRIPT = fileURLToPath(new URL("../scripts/content-check.mjs", import.meta.url));
const DATA = fileURLToPath(new URL("../data", import.meta.url));

// 像建置流程那樣把檢查當指令跑，回傳結束代碼和輸出。
function runCheck(dataDir) {
  return new Promise((resolve) => {
    execFile(process.execPath, ["--no-warnings", SCRIPT, dataDir], (error, stdout, stderr) =>
      resolve({ code: error ? error.code : 0, output: stdout + stderr }),
    );
  });
}

// 一份最小、合格的內容；每個測試只弄壞一個地方。
function good() {
  return {
    categories: ["工作效率", "程式開發"],
    levels: ["L1", "L2", "L3"],
    difficulties: ["入門", "進階", "高手"],
    platforms: ["X", "Reddit"],
    cases: [
      {
        id: "meeting-notes",
        title: "會議記錄整理",
        summary: "把逐字稿變成待辦",
        category: "工作效率",
        tools: ["ChatGPT"],
        difficulty: "入門",
        level: "L1",
        timeSaved: null,
        problem: "會議後沒人整理",
        steps: ["貼上逐字稿", "請 AI 列出待辦"],
        tips: [],
        sourcePlatform: "Reddit",
        sourceAuthor: "u/someone",
        sourceUrl: "https://www.reddit.com/r/x/comments/abc/",
        sourceDate: "2026-12-01",
        publishedDate: "2026-12-02",
        tags: ["會議"],
      },
    ],
    howtos: [
      {
        slug: "how-to-summarize-meeting",
        level: "L1",
        question: "怎麼整理會議記錄？",
        summary: "三步驟",
        intro: "先準備逐字稿",
        caseIds: ["meeting-notes"],
        steps: ["步驟一"],
      },
    ],
    guides: [],
    startPath: { steps: [{ step: 1, title: "先看這篇", links: [{ order: 1, href: "/cases/meeting-notes", caseId: "meeting-notes", level: "L1" }] }] },
    tools: [
      {
        slug: "chatgpt",
        name: "ChatGPT",
        officialUrl: "https://chatgpt.com",
        description: "對話式 AI",
        pricing: "有免費方案",
        pricingCheckedDate: "2026-12-01",
        pricingSource: "https://openai.com/chatgpt/pricing",
        category: "對話",
        isAffiliate: false,
        affiliateUrl: null,
      },
    ],
  };
}

test("合格的內容沒有任何問題", () => {
  assert.deepEqual(checkContent(good()), []);
});

test("網站現有的內容全部通過", async () => {
  const content = await loadContent();
  for (const name of ["cases", "howtos", "guides", "tools"]) assert.ok(content[name].length > 0, `${name} 沒讀到`);
  assert.ok(content.startPath.steps.length > 0);
  assert.deepEqual(checkContent(content), []);
});

// [測試名稱, 怎麼弄壞, 問題訊息裡一定要出現的字]
const BROKEN = [
  ["案例分類不在允許清單", (c) => (c.cases[0].category = "投資理財"), ["data/cases.json", "meeting-notes", "category", "投資理財"]],
  ["案例缺標題", (c) => delete c.cases[0].title, ["data/cases.json", "meeting-notes", "title"]],
  ["案例標題是空白", (c) => (c.cases[0].title = "  "), ["data/cases.json", "meeting-notes", "title"]],
  ["案例沒有步驟", (c) => (c.cases[0].steps = []), ["data/cases.json", "meeting-notes", "steps"]],
  ["案例等級寫錯", (c) => (c.cases[0].level = "L4"), ["data/cases.json", "meeting-notes", "level", "L4"]],
  ["案例難度寫錯", (c) => (c.cases[0].difficulty = "簡單"), ["data/cases.json", "meeting-notes", "difficulty", "簡單"]],
  ["案例來源平台寫錯", (c) => (c.cases[0].sourcePlatform = "Threads"), ["data/cases.json", "meeting-notes", "sourcePlatform", "Threads"]],
  ["案例缺來源作者", (c) => delete c.cases[0].sourceAuthor, ["data/cases.json", "meeting-notes", "sourceAuthor"]],
  ["案例來源連結不是 https 網址", (c) => (c.cases[0].sourceUrl = "reddit.com/r/x"), ["data/cases.json", "meeting-notes", "sourceUrl"]],
  ["案例來源連結是 javascript:", (c) => (c.cases[0].sourceUrl = "javascript:alert(1)"), ["data/cases.json", "meeting-notes", "sourceUrl"]],
  ["案例 id 不是小寫英數加連字號", (c) => ((c.cases[0].id = "Meeting Notes"), (c.howtos[0].caseIds = []), (c.startPath.steps = [])), ["data/cases.json", "Meeting Notes", "id"]],
  ["案例發布日期格式不對", (c) => (c.cases[0].publishedDate = "2026/12/02"), ["data/cases.json", "meeting-notes", "publishedDate"]],
  ["案例發布日期不存在", (c) => (c.cases[0].publishedDate = "2026-02-30"), ["data/cases.json", "meeting-notes", "publishedDate"]],
  ["案例 id 重複", (c) => c.cases.push(structuredClone(c.cases[0])), ["data/cases.json", "meeting-notes", "重複"]],
  ["做法頁指到不存在的案例", (c) => (c.howtos[0].caseIds = ["no-such-case"]), ["data/howtos.json", "how-to-summarize-meeting", "caseIds", "no-such-case"]],
  ["做法頁缺問題", (c) => delete c.howtos[0].question, ["data/howtos.json", "how-to-summarize-meeting", "question"]],
  ["做法頁等級寫錯", (c) => (c.howtos[0].level = "初級"), ["data/howtos.json", "how-to-summarize-meeting", "level"]],
  ["做法頁 slug 重複", (c) => c.howtos.push(structuredClone(c.howtos[0])), ["data/howtos.json", "how-to-summarize-meeting", "重複"]],
  ["工具缺官方網址", (c) => delete c.tools[0].officialUrl, ["data/tools.json", "chatgpt", "officialUrl"]],
  ["工具標成分潤卻沒有分潤連結", (c) => (c.tools[0].isAffiliate = true), ["data/tools.json", "chatgpt", "affiliateUrl"]],
  ["工具 slug 重複", (c) => c.tools.push(structuredClone(c.tools[0])), ["data/tools.json", "chatgpt", "重複"]],
  ["案例標題不是文字", (c) => (c.cases[0].title = 123), ["data/cases.json", "meeting-notes", "title"]],
  ["案例步驟不是清單", (c) => (c.cases[0].steps = "貼上逐字稿"), ["data/cases.json", "meeting-notes", "steps"]],
  ["案例步驟裡有空白的一步", (c) => (c.cases[0].steps = ["貼上逐字稿", " "]), ["data/cases.json", "meeting-notes", "steps"]],
  ["案例缺工具清單", (c) => delete c.cases[0].tools, ["data/cases.json", "meeting-notes", "tools"]],
  ["案例缺標籤清單", (c) => delete c.cases[0].tags, ["data/cases.json", "meeting-notes", "tags"]],
  ["案例缺提醒清單", (c) => delete c.cases[0].tips, ["data/cases.json", "meeting-notes", "tips"]],
  ["案例來源連結少了兩條斜線", (c) => (c.cases[0].sourceUrl = "https:reddit.com/r/x"), ["data/cases.json", "meeting-notes", "sourceUrl"]],
  ["案例那一筆是空的", (c) => c.cases.push(null), ["data/cases.json", "第 2 筆"]],
  ["做法頁缺前言", (c) => delete c.howtos[0].intro, ["data/howtos.json", "how-to-summarize-meeting", "intro"]],
  ["做法頁沒有步驟", (c) => (c.howtos[0].steps = []), ["data/howtos.json", "how-to-summarize-meeting", "steps"]],
  ["做法頁缺案例清單", (c) => delete c.howtos[0].caseIds, ["data/howtos.json", "how-to-summarize-meeting", "caseIds"]],
  ["做法頁案例清單不是清單", (c) => (c.howtos[0].caseIds = "meeting-notes"), ["data/howtos.json", "how-to-summarize-meeting", "caseIds"]],
  ["工具缺價格說明", (c) => delete c.tools[0].pricing, ["data/tools.json", "chatgpt", "pricing"]],
  ["工具缺分類", (c) => delete c.tools[0].category, ["data/tools.json", "chatgpt", "category"]],
  ["新手路線指到不存在的案例", (c) => (c.startPath.steps[0].links[0].caseId = "gone"), ["data/start-path.json", "gone"]],
  [
    "入門章節缺段落",
    (c) => c.guides.push({ slug: "why-use-ai", level: "L1", title: "為什麼要用 AI", seoTitle: "t", description: "d", summary: "s" }),
    ["data/guides.json", "why-use-ai", "sections"],
  ],
  [
    "入門章節指到不存在的案例",
    (c) =>
      c.guides.push({
        slug: "why-use-ai",
        level: "L1",
        title: "為什麼要用 AI",
        seoTitle: "t",
        description: "d",
        summary: "s",
        sections: [{ id: "s1", heading: null, blocks: [{ type: "caseLinks", items: [{ caseId: "gone", href: "/cases/gone", text: "看案例" }] }] }],
      }),
    ["data/guides.json", "why-use-ai", "gone"],
  ],
  [
    "入門章節等級寫錯",
    (c) => c.guides.push({ slug: "why-use-ai", level: "L9", title: "為什麼要用 AI", seoTitle: "t", description: "d", summary: "s", sections: [] }),
    ["data/guides.json", "why-use-ai", "level"],
  ],
];

for (const [name, breakIt, mustMention] of BROKEN) {
  test(`擋下：${name}`, () => {
    const content = good();
    breakIt(content);
    const issues = checkContent(content);
    assert.equal(issues.length, 1, `應該剛好 1 個問題，實際：\n${issues.join("\n")}`);
    for (const word of mustMention) assert.ok(issues[0].includes(word), `訊息要提到「${word}」，實際：${issues[0]}`);
  });
}

test("一次回報所有問題，不是遇到第一個就停", () => {
  const content = good();
  content.cases[0].category = "投資理財";
  content.cases[0].level = "L4";
  delete content.tools[0].officialUrl;
  assert.equal(checkContent(content).length, 3);
});

test("當指令跑：內容沒問題時成功結束", async () => {
  const { code, output } = await runCheck(DATA);
  assert.equal(code, 0, output);
  assert.match(output, /內容檢查通過/);
});

test("當指令跑：內容有問題時以失敗結束（建置會停在這裡），並列出問題", async () => {
  const dir = await mkdtemp(join(tmpdir(), "content-check-"));
  await cp(DATA, dir, { recursive: true });
  const file = join(dir, "cases.json");
  const cases = JSON.parse(await readFile(file, "utf8"));
  const brokenId = cases[0].id;
  cases[0].category = "投資理財";
  await writeFile(file, JSON.stringify(cases));
  const { code, output } = await runCheck(dir);
  assert.equal(code, 1, output);
  assert.ok(output.includes(brokenId) && output.includes("category"), output);
});

test("建置指令的第一步就是內容檢查", async () => {
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.match(pkg.scripts.build, /^node scripts\/content-check\.mjs && /);
});

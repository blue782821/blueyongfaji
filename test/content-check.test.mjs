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
    today: "2026-12-30",
    newsKinds: ["馬上可以試", "跟錢有關", "先知道就好"],
    newsArts: ["手機", "錢幣", "鎖頭", "喇叭", "禮物", "火箭", "寶箱"],
    newsApproved: [],
    news: [
      {
        date: "2026-12-30",
        headline: {
          id: "voice-camera",
          company: "OpenAI",
          art: "手機",
          title: "語音可以開鏡頭",
          body: ["新的語音模式看得到鏡頭畫面", "iPhone 和 Android 都有"],
          why: "修東西時直接拍給它看",
          sourceName: "OpenAI 官網",
          sourceUrl: "https://openai.com/index/voice-camera",
          sourceDate: "2026-12-29",
        },
        briefs: [
          {
            id: "claude-double-usage",
            company: "Anthropic",
            kind: "跟錢有關",
            art: "錢幣",
            title: "Claude 付費方案用量加倍",
            why: "有大份的工作，趁這幾天丟給它做",
            sourceName: "Anthropic 官網",
            sourceUrl: "https://www.anthropic.com/news/double-usage",
            sourceDate: "2026-12-28",
          },
        ],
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

// 最新消息：Grok 每天自己更新、自己合併，所以這一段是唯一真的擋得住的關卡。
const lead = (c) => c.news[0].headline;
const brief = (c) => c.news[0].briefs[0];
const anotherDay = (c, date, changes = {}) => c.news.push({ date, headline: { ...structuredClone(lead(c)), id: "older", title: "另一則", sourceUrl: "https://openai.com/older", sourceDate: date, ...changes }, briefs: [] });
BROKEN.push(
  ["快報日期不存在", (c) => (c.news[0].date = "2026-02-30"), ["data/news.json", "2026-02-30", "date"]],
  ["快報日期是未來", (c) => ((c.today = "2026-12-29")), ["data/news.json", "2026-12-30", "date", "未來"]],
  ["同一天寫了兩筆", (c) => anotherDay(c, "2026-12-30"), ["data/news.json", "2026-12-30", "重複"]],
  ["快報沒有頭條", (c) => delete c.news[0].headline, ["data/news.json", "2026-12-30", "headline"]],
  ["快訊不是清單", (c) => (c.news[0].briefs = "無"), ["data/news.json", "2026-12-30", "briefs"]],
  ["快訊超過 5 則", (c) => (c.news[0].briefs = Array.from({ length: 6 }, (_, i) => ({ ...brief(c), art: c.newsArts[i + 1], id: `n${i}`, title: `第 ${i} 則`, sourceUrl: `https://a.com/${i}` }))), ["data/news.json", "2026-12-30", "briefs", "5"]],
  ["快訊有一則是空的", (c) => c.news[0].briefs.push(null), ["data/news.json", "2026-12-30", "快訊第 2 則"]],
  ["消息缺公司", (c) => delete brief(c).company, ["2026-12-30", "claude-double-usage", "company"]],
  ["消息缺標題", (c) => (lead(c).title = " "), ["2026-12-30", "voice-camera", "title"]],
  ["消息缺「跟你有什麼關係」", (c) => delete brief(c).why, ["claude-double-usage", "why"]],
  ["消息缺來源名稱", (c) => delete brief(c).sourceName, ["claude-double-usage", "sourceName"]],
  ["消息沒附原文網址", (c) => delete brief(c).sourceUrl, ["claude-double-usage", "sourceUrl"]],
  ["原文網址不是 https", (c) => (brief(c).sourceUrl = "http://a.com/x"), ["claude-double-usage", "sourceUrl"]],
  ["消息代號格式不對", (c) => (brief(c).id = "Claude 加倍"), ["Claude 加倍", "id"]],
  ["快訊沒有分類", (c) => delete brief(c).kind, ["claude-double-usage", "kind"]],
  ["快訊分類寫錯", (c) => (brief(c).kind = "很重要"), ["claude-double-usage", "kind", "很重要"]],
  ["消息沒有配圖", (c) => delete lead(c).art, ["voice-camera", "art"]],
  ["配圖不在圖庫裡", (c) => (brief(c).art = "恐龍"), ["claude-double-usage", "art", "恐龍", "錢幣"]],
  ["同一天有兩則用同一張配圖", (c) => (brief(c).art = "手機"), ["claude-double-usage", "art", "手機", "重複"]],
  ["頭條沒有內文", (c) => delete lead(c).body, ["voice-camera", "body"]],
  ["頭條內文超過 4 句", (c) => (lead(c).body = ["一", "二", "三", "四", "五"]), ["voice-camera", "body", "4"]],
  ["原文日期比快報晚", (c) => (brief(c).sourceDate = "2026-12-31"), ["claude-double-usage", "sourceDate"]],
  ["原文是 7 天以前的舊聞", (c) => (brief(c).sourceDate = "2026-12-22"), ["claude-double-usage", "sourceDate", "7"]],
  ["消息代號跟別天重複", (c) => anotherDay(c, "2026-12-28", { id: "voice-camera" }), ["voice-camera", "id", "重複"]],
  ["同一篇原文換個代號再放一次", (c) => anotherDay(c, "2026-12-29", { sourceUrl: lead(c).sourceUrl }), ["sourceUrl", "重複"]],
  ["標題太長", (c) => (brief(c).title = "很".repeat(27)), ["claude-double-usage", "title", "26"]],
  ["「跟你有什麼關係」太長", (c) => (brief(c).why = "很".repeat(41)), ["claude-double-usage", "why", "40"]],
  ["頭條有一句太長", (c) => (lead(c).body[1] = "很".repeat(46)), ["voice-camera", "body", "45"]],
  ["文字有句號", (c) => (brief(c).why = "趁這幾天用。"), ["claude-double-usage", "why", "。"]],
  ["文字有分號", (c) => (lead(c).body[0] = "先開鏡頭；再說話"), ["voice-camera", "body", "；"]],
  ["混進簡體字", (c) => (brief(c).title = "用量加倍，这几天有效"), ["claude-double-usage", "title", "这"]],
  ["混進 Big5 裡也有的簡體字", (c) => (brief(c).title = "价格不變"), ["claude-double-usage", "title", "价"]],
  ["相關案例不存在", (c) => (brief(c).caseIds = ["gone"]), ["claude-double-usage", "caseIds", "gone"]],
  ["更正沒寫日期", (c) => (brief(c).correction = { text: "日期寫錯了" }), ["claude-double-usage", "更正", "date"]],
  ["更正沒寫內容", (c) => (brief(c).correction = { date: "2026-12-30" }), ["claude-double-usage", "更正", "text"]],
  ["敏感題材沒有 Blue 核可：醫療", (c) => (brief(c).title = "AI 幫醫師看 X 光"), ["claude-double-usage", "醫", "Blue"]],
  ["敏感題材沒有 Blue 核可：投資", (c) => (brief(c).why = "想買股票的人可以看"), ["claude-double-usage", "股", "Blue"]],
  ["敏感題材沒有 Blue 核可：法律", (c) => (lead(c).body[0] = "作家提告 OpenAI"), ["voice-camera", "提告", "Blue"]],
  ["敏感題材沒有 Blue 核可：政治", (c) => (lead(c).title = "總統談 AI"), ["voice-camera", "總統", "Blue"]],
  ["快訊偷帶頭條才有的內文", (c) => (brief(c).body = ["總統簽署新法案。"]), ["claude-double-usage", "body"]],
  ["欄位名稱打錯", (c) => (brief(c).corection = { date: "2026-12-30", text: "寫錯了" }), ["claude-double-usage", "corection"]],
  ["當天那一筆有不認得的欄位", (c) => (c.news[0].note = "給 Blue 看"), ["2026-12-30", "note"]],
  ["敏感題材：人名", (c) => (brief(c).title = "川普談 AI"), ["claude-double-usage", "川普", "Blue"]],
  ["敏感題材：法律的其他說法", (c) => (brief(c).title = "作家控告 OpenAI"), ["claude-double-usage", "控告", "Blue"]],
  ["敏感題材：英文縮寫不分大小寫", (c) => (brief(c).title = "OpenAI 準備 ipo"), ["claude-double-usage", "ipo", "Blue"]],
  ["敏感題材：醫療的英文機關", (c) => (brief(c).title = "FDA 開放 AI 手錶"), ["claude-double-usage", "FDA", "Blue"]],
  ["簡體字：么、听", (c) => (brief(c).title = "用 AI 听歌"), ["claude-double-usage", "title", "听"]],
  ["簡體字：要看前後文的字", (c) => (brief(c).title = "更新以后更快"), ["claude-double-usage", "title", "以后"]],
  ["最新消息檔不是清單", (c) => (c.news = {}), ["data/news.json", "清單"]],
);

for (const [name, breakIt, mustMention] of BROKEN) {
  test(`擋下：${name}`, () => {
    const content = good();
    breakIt(content);
    const issues = checkContent(content);
    assert.equal(issues.length, 1, `應該剛好 1 個問題，實際：\n${issues.join("\n")}`);
    for (const word of mustMention) assert.ok(issues[0].includes(word), `訊息要提到「${word}」，實際：${issues[0]}`);
  });
}

test("敏感題材有 Blue 核可就放行", () => {
  const content = good();
  brief(content).title = "AI 幫醫師看 X 光";
  const [issue] = checkContent(content);
  const code = issue.match(/claude-double-usage@[0-9a-f]{12}/)?.[0];
  assert.ok(code, `訊息要附上核可碼，實際：${issue}`);
  content.newsApproved = [code];
  assert.deepEqual(checkContent(content), []);
  // 核可的是「這段文字」，不是這個代號：內容一改就要重新核可
  brief(content).why = "醫院已經在用，你也可以用";
  assert.equal(checkContent(content).length, 2);
  // 只寫代號不算數
  content.newsApproved = ["claude-double-usage"];
  assert.equal(checkContent(content).length, 2);
});

test("還沒有任何消息、當天沒有快訊，都算合格（寧缺勿濫）", () => {
  const content = good();
  content.news[0].briefs = [];
  assert.deepEqual(checkContent(content), []);
  content.news = [];
  assert.deepEqual(checkContent(content), []);
});

test("同一個更新紀錄頁、同一天的兩個功能：網址加上各自的 #錨點就都能放", () => {
  const content = good();
  const page = "https://help.openai.com/release-notes";
  const second = { ...structuredClone(brief(content)), id: "second", art: "鎖頭", title: "另一個功能" };
  content.news[0].briefs.push(second);
  brief(content).sourceUrl = page;
  second.sourceUrl = page;
  assert.match(checkContent(content).join(), /#錨點/);
  brief(content).sourceUrl = `${page}#a`;
  second.sourceUrl = `${page}#b`;
  assert.deepEqual(checkContent(content), []);
});

test("不同天可以用同一張配圖", () => {
  const content = good();
  anotherDay(content, "2026-12-29");
  assert.deepEqual(checkContent(content), []);
});

test("每一張可以挑的配圖都真的有畫", async () => {
  const { NEWS_ARTS } = await import("../src/lib/site.ts");
  const drawings = await readFile(new URL("../src/components/NewsArt.tsx", import.meta.url), "utf8");
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  for (const name of NEWS_ARTS) {
    assert.match(drawings, new RegExp(`^  ${name}: \\(`, "m"), `NewsArt.tsx 沒有「${name}」`);
    assert.ok(readme.includes(`\`${name}\``), `README 的配圖對照表沒有「${name}」`);
  }
});

test("台灣也會用的字和字尾相同的英文不會被誤擋", () => {
  for (const title of ["周杰倫的茶几離這裡 3 公里", "天后的風采，若干干擾", "Netflix 用 AI 做字幕", "這裡告訴你怎麼用", "公告上線時會被告知", "了解和解決問題"]) {
    const content = good();
    brief(content).title = title;
    assert.deepEqual(checkContent(content), [], title);
  }
});

test("英文和數字算半個字，長一點的英文名稱不會被誤擋", () => {
  const content = good();
  brief(content).title = "Google 讓 Gemini 拒絕幫人破解加密，ChatGPT 也跟進";
  assert.deepEqual(checkContent(content), []);
});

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

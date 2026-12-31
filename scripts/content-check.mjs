// 內容檢查：文章資料寫壞時，在上線前擋下來，並說清楚是哪個檔案、哪一筆、哪個欄位。
// checkContent() 是純函式，回傳問題清單；空陣列代表全部合格。
// 當指令跑（npm run build 的第一步）：node scripts/content-check.mjs [資料夾，預設 data/]
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { simplifiedCharacters } from "./simplified.mjs";
import { daysBetween, taipeiDate } from "../src/lib/news.ts";

const DEFAULT_DATA_DIR = fileURLToPath(new URL("../data", import.meta.url));
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// 最新消息的上限。字數：中文一個字算 1，英文、數字、空格算半個字。
const NEWS_LIMITS = { briefs: 5, sentences: 4, sourceAgeDays: 7, title: 26, why: 40, sentence: 45, correction: 60 };
// 出現這些字的消息，要 Blue 看過、把核可碼寫進 data/news-approved.json 才會上線。
// 這份清單不可能列完，沒列到但屬於這四類的，一樣要先問 Blue（寫在 ZONES.md）。
const SENSITIVE = [
  ["政治", "總統 總理 首相 部長 行政院 立法院 立委 政黨 選舉 選票 候選人 公投 罷免 國會 參議員 眾議員 議員 白宮 政府 官員 行政命令 執政 在野 外交 制裁 關稅 國防 軍方 軍事 戰爭 民進黨 國民黨 民眾黨 共產黨 兩岸 統獨 川普 拜登 習近平 賴清德 Trump Biden"],
  ["醫療", "醫 藥 癌 症 疫苗 病人 病患 患者 疾病 生病 看病 診斷 治療 手術 健康 健保 心理諮商 自殺 FDA"],
  ["法律", "法律 法院 法官 法庭 法案 法規 立法 修法 違法 律師 訴訟 起訴 上訴 勝訴 敗訴 官司 提告 控告 被告(?!知) 原告(?!訴) 判決 判賠 判刑 檢方 檢察 罰款 開罰 罰金 和解(?!決|釋|答|析) 侵權 禁令"],
  ["投資", "投資 股 理財 基金 債券 期貨 匯率 加密貨幣 比特幣 以太幣 虛擬貨幣 穩定幣 殖利率 募資 融資 估值 市值 財報 IPO ETF"],
].map(([topic, words]) => ({
  topic,
  // 英文要整個字才算（Netflix 裡面有 etf），不分大小寫；(?!知) 是「後面接這個字就不算」，避免誤擋「被告知」
  patterns: words.split(" ").map((word) => (/^[A-Za-z]+$/.test(word) ? new RegExp(`(?<![a-z])${word}(?![a-z])`, "i") : new RegExp(word))),
}));
const DAY_FIELDS = ["date", "headline", "briefs"];
const ITEM_FIELDS = ["id", "company", "art", "title", "why", "sourceName", "sourceUrl", "sourceDate", "caseIds", "correction"];

// 核可碼 = 代號 + 這一則所有文字的指紋。Blue 核可的是他看過的那段文字，內容一改，指紋就變，要重新核可。
function approvalCode(item) {
  const text = JSON.stringify([item.company, item.title, item.body, item.why, item.sourceName, item.correction?.text]);
  return `${item.id}@${createHash("sha256").update(text).digest("hex").slice(0, 12)}`;
}

export async function loadContent(dataDir = DEFAULT_DATA_DIR) {
  // 允許值跟網站程式共用同一份（需要 Node 22.18 以上才能直接讀 .ts）
  const { CATEGORIES, LEVEL_CODES, DIFFICULTIES, SOURCE_PLATFORMS, NEWS_KINDS, NEWS_ARTS } = await import("../src/lib/site.ts");
  const read = async (name) => JSON.parse(await readFile(join(dataDir, name), "utf8"));
  const [cases, howtos, guides, tools, startPath, news, newsApproved] = await Promise.all(
    ["cases.json", "howtos.json", "guides.json", "tools.json", "start-path.json", "news.json", "news-approved.json"].map(read),
  );
  return {
    categories: CATEGORIES.map((category) => category.name),
    levels: [...LEVEL_CODES],
    difficulties: [...DIFFICULTIES],
    platforms: [...SOURCE_PLATFORMS],
    newsKinds: [...NEWS_KINDS],
    newsArts: [...NEWS_ARTS],
    today: taipeiDate(new Date()),
    cases,
    howtos,
    guides,
    tools,
    startPath,
    news,
    newsApproved,
  };
}

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isMissing = (value) => value === undefined || value === null || (typeof value === "string" && value.trim() === "");

function isHttpsUrl(value) {
  if (typeof value !== "string" || !value.startsWith("https://")) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// 檢查一個檔案裡的一筆資料。每個欄位最多回報一個問題。
function inspect(issues, file, item, key) {
  const report = (field, message) => issues.push(`${file} › ${key} › ${field}：${message}`);
  // 欄位是有內容的文字才回傳 true；不是的話回報原因。
  const text = (field) => {
    if (isMissing(item[field])) report(field, "必填，目前是空的");
    else if (typeof item[field] !== "string") report(field, "要是文字");
    else return true;
    return false;
  };
  return {
    report,
    texts: (fields) => fields.forEach(text),
    list(field, { allowEmpty = false } = {}) {
      const value = item[field];
      if (value === undefined || value === null) report(field, "必填，目前沒有這個欄位");
      else if (!Array.isArray(value)) report(field, "要是清單（用 [ ] 包起來）");
      else if (!allowEmpty && value.length === 0) report(field, "至少要有一項");
      else if (!value.every(isText)) report(field, "清單裡每一項都要是有內容的文字");
      else return value;
      return [];
    },
    oneOf(field, allowed) {
      if (text(field) && !allowed.includes(item[field])) report(field, `「${item[field]}」不在允許的值裡（${allowed.join("、")}）`);
    },
    https(field) {
      if (text(field) && !isHttpsUrl(item[field])) report(field, `「${item[field]}」不是 https:// 開頭的完整網址`);
    },
    date(field, { optional = false } = {}) {
      if (optional && isMissing(item[field])) return;
      if (text(field) && !isRealDate(item[field])) report(field, `「${item[field]}」不是存在的日期（格式 YYYY-MM-DD）`);
    },
    slug(field) {
      if (text(field) && !SLUG.test(item[field])) report(field, `「${item[field]}」只能用小寫英文、數字和連字號（會變成網址）`);
    },
  };
}

// 逐筆檢查一個檔案：空的那一筆直接回報，重複的識別欄位回報一次。
function eachItem(issues, file, items, keyField, checkItem) {
  const seen = new Set();
  const reportedDuplicate = new Set();
  items.forEach((item, index) => {
    const position = `第 ${index + 1} 筆`;
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      issues.push(`${file} › ${position}：這一筆是空的或格式不對`);
      return;
    }
    const key = isText(item[keyField]) ? item[keyField] : position;
    if (seen.has(key) && !reportedDuplicate.has(key)) {
      issues.push(`${file} › ${key} › ${keyField}：重複，同一個 ${keyField} 出現不只一次`);
      reportedDuplicate.add(key);
    }
    seen.add(key);
    checkItem(inspect(issues, file, item, key), item);
  });
}

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const textWidth = (text) => [...text].reduce((sum, char) => sum + (char.codePointAt(0) < 0x2000 ? 0.5 : 1), 0);

// 最新消息每天由 Grok 更新、自己合併，沒有人先看過，所以這裡擋得比其他檔案嚴。
function checkNews(issues, content, missingCase) {
  const file = "data/news.json";
  if (!Array.isArray(content.news)) {
    issues.push(`${file}：整個檔案要是清單（用 [ ] 包起來），每天一筆`);
    return;
  }
  const approved = new Set(content.newsApproved);
  const seenIds = new Set();
  const seenSources = new Set();

  // 不認得的欄位一律擋：不然寫在裡面的文字沒有人檢查，欄位名稱打錯也不會有人發現。
  const noExtraFields = (check, item, allowed) => {
    for (const field of Object.keys(item)) if (!allowed.includes(field)) check.report(field, `不能有這個欄位，這裡只能寫 ${allowed.join("、")}`);
  };

  const checkItem = (day, item, place, isHeadline, usedArts) => {
    const check = inspect(issues, file, item, `${day.date} › ${place}${isText(item.id) ? `（${item.id}）` : ""}`);
    // 會顯示在網站上的文字：長度、標點、簡體字、敏感題材。每個欄位最多回報一個問題。
    const wording = (field, value, limit) => {
      if (!isText(value)) return;
      const width = textWidth(value);
      const mark = value.match(/[。；;]/);
      const simplified = simplifiedCharacters(value);
      if (width > limit) check.report(field, `太長，上限 ${limit} 個字，現在 ${width} 個（英文數字算半個字）`);
      else if (mark) check.report(field, `不能有「${mark[0]}」，站上的文字不用句號和分號，改成逗號或拆成兩句`);
      else if (simplified.length > 0) check.report(field, `有簡體字「${simplified.join("、")}」，請改成繁體`);
      else if (!approved.has(approvalCode(item))) {
        for (const { topic, patterns } of SENSITIVE) {
          const found = patterns.map((pattern) => value.match(pattern)?.[0]).find(Boolean);
          if (!found) continue;
          check.report(field, `出現「${found}」，屬於${topic}題材，要 Blue 核可才能上線（核可碼 ${approvalCode(item)}）。先拿掉這一則，其他則可以照常更新`);
          return;
        }
      }
    };

    noExtraFields(check, item, [...ITEM_FIELDS, isHeadline ? "body" : "kind"]);
    check.slug("id");
    check.texts(["company", "title", "why", "sourceName"]);
    wording("company", item.company, 20);
    wording("title", item.title, NEWS_LIMITS.title);
    wording("why", item.why, NEWS_LIMITS.why);
    wording("sourceName", item.sourceName, 20);
    check.https("sourceUrl");
    check.date("sourceDate");
    check.oneOf("art", content.newsArts);
    if (isText(item.art) && usedArts.has(item.art)) check.report("art", `「${item.art}」重複，同一天的每一則要用不同的配圖`);
    usedArts.add(item.art);
    if (isHeadline) {
      const body = check.list("body");
      if (body.length > NEWS_LIMITS.sentences) check.report("body", `最多 ${NEWS_LIMITS.sentences} 句，現在 ${body.length} 句`);
      else body.forEach((sentence) => wording("body", sentence, NEWS_LIMITS.sentence));
    } else {
      check.oneOf("kind", content.newsKinds);
    }

    if (isRealDate(item.sourceDate) && isRealDate(day.date)) {
      const age = daysBetween(item.sourceDate, day.date);
      if (age < 0) check.report("sourceDate", `原文日期 ${item.sourceDate} 比快報日期還晚`);
      else if (age > NEWS_LIMITS.sourceAgeDays) check.report("sourceDate", `原文是 ${age} 天前的，超過 ${NEWS_LIMITS.sourceAgeDays} 天就不算最新消息`);
    }
    if (isText(item.id)) {
      if (seenIds.has(item.id)) check.report("id", "重複，這個代號已經用過了");
      seenIds.add(item.id);
    }
    if (isText(item.sourceUrl)) {
      const source = `${item.sourceUrl} ${item.sourceDate}`;
      if (seenSources.has(source)) check.report("sourceUrl", "重複，同一篇原文已經放過了。如果是同一頁裡的另一個消息，網址後面加上那一段的 #錨點");
      seenSources.add(source);
    }
    if (item.caseIds !== undefined) {
      for (const caseId of check.list("caseIds", { allowEmpty: true })) {
        if (missingCase(caseId)) check.report("caseIds", `指到不存在的案例「${caseId}」`);
      }
    }
    if (item.correction !== undefined) {
      const fix = inspect(issues, file, isObject(item.correction) ? item.correction : {}, `${day.date} › ${place}（${item.id}）› 更正`);
      fix.date("date");
      fix.texts(["text"]);
      wording("correction", item.correction?.text, NEWS_LIMITS.correction);
    }
  };

  eachItem(issues, file, content.news, "date", (check, day) => {
    noExtraFields(check, day, DAY_FIELDS);
    check.date("date");
    if (isRealDate(day.date) && day.date > content.today) check.report("date", `是未來的日期，今天是 ${content.today}（台北時間）`);
    const usedArts = new Set();
    if (isObject(day.headline)) checkItem(day, day.headline, "頭條", true, usedArts);
    else check.report("headline", "必填，每天要有 1 則頭條");
    if (!Array.isArray(day.briefs)) {
      check.report("briefs", "要是清單（用 [ ] 包起來），沒有快訊就寫 []");
      return;
    }
    if (day.briefs.length > NEWS_LIMITS.briefs) check.report("briefs", `最多 ${NEWS_LIMITS.briefs} 則，現在 ${day.briefs.length} 則`);
    day.briefs.forEach((item, index) => {
      const place = `快訊第 ${index + 1} 則`;
      if (isObject(item)) checkItem(day, item, place, false, usedArts);
      else check.report("briefs", `${place}是空的或格式不對`);
    });
  });
}

export function checkContent(content) {
  const issues = [];
  const caseIds = new Set(content.cases.map((item) => item?.id));
  const missingCase = (caseId) => !caseIds.has(caseId);

  eachItem(issues, "data/cases.json", content.cases, "id", (check, item) => {
    check.slug("id");
    check.texts(["title", "summary", "problem", "sourceAuthor"]);
    check.oneOf("category", content.categories);
    check.oneOf("level", content.levels);
    check.oneOf("difficulty", content.difficulties);
    check.oneOf("sourcePlatform", content.platforms);
    check.https("sourceUrl");
    check.date("publishedDate");
    check.date("sourceDate", { optional: true });
    check.list("steps");
    check.list("tools", { allowEmpty: true });
    check.list("tips", { allowEmpty: true });
    check.list("tags", { allowEmpty: true });
    if (item.quickStart !== undefined) {
      const quick = item.quickStart;
      if (!isObject(quick)) check.report("quickStart", "要是 { title, intro, prompt, reminders } 的格式");
      else {
        for (const field of ["title", "intro", "prompt"]) {
          if (!isText(quick[field])) check.report(`quickStart.${field}`, "必填，要是有內容的文字");
        }
        if (!Array.isArray(quick.reminders) || !quick.reminders.every(isText)) check.report("quickStart.reminders", "要是文字清單，沒有提醒就寫 []");
      }
    }
  });

  eachItem(issues, "data/howtos.json", content.howtos, "slug", (check) => {
    check.slug("slug");
    check.texts(["question", "summary", "intro"]);
    check.oneOf("level", content.levels);
    check.list("steps");
    for (const caseId of check.list("caseIds", { allowEmpty: true })) {
      if (missingCase(caseId)) check.report("caseIds", `指到不存在的案例「${caseId}」`);
    }
  });

  eachItem(issues, "data/guides.json", content.guides, "slug", (check, guide) => {
    check.slug("slug");
    check.texts(["title", "seoTitle", "description", "summary"]);
    check.oneOf("level", content.levels);
    if (!Array.isArray(guide.sections)) {
      check.report("sections", "必填，要是段落清單");
      return;
    }
    for (const section of guide.sections) {
      for (const block of section?.blocks ?? []) {
        if (block?.type !== "caseLinks") continue;
        for (const link of block.items ?? []) {
          if (missingCase(link?.caseId)) check.report("caseLinks", `指到不存在的案例「${link?.caseId}」`);
        }
      }
    }
  });

  eachItem(issues, "data/tools.json", content.tools, "slug", (check, tool) => {
    check.slug("slug");
    check.texts(["name", "description", "pricing", "pricingSource", "category"]);
    check.https("officialUrl");
    check.date("pricingCheckedDate");
    if (tool.isAffiliate === true && !isHttpsUrl(tool.affiliateUrl)) {
      check.report("affiliateUrl", "標成分潤（isAffiliate: true）就要填 https:// 開頭的分潤連結");
    }
  });

  checkNews(issues, content, missingCase);

  (content.startPath?.steps ?? []).forEach((step, index) => {
    for (const link of step?.links ?? []) {
      if (link?.caseId !== undefined && missingCase(link.caseId)) {
        issues.push(`data/start-path.json › 第 ${index + 1} 步 › links：指到不存在的案例「${link.caseId}」`);
      }
    }
  });

  return issues;
}

// 直接執行時：有問題就列出來並以失敗結束，讓建置停下來。
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const content = await loadContent(process.argv[2]);
  const issues = checkContent(content);
  if (issues.length > 0) {
    console.error(`內容檢查沒過，共 ${issues.length} 個問題：`);
    for (const issue of issues) console.error(`  ✗ ${issue}`);
    process.exit(1);
  }
  console.log(
    `內容檢查通過：${content.cases.length} 篇案例、${content.howtos.length} 篇做法、${content.guides.length} 篇入門、${content.tools.length} 個工具、${content.news.length} 天消息`,
  );
}

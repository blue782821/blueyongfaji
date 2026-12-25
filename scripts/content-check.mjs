// 內容檢查：文章資料寫壞時，在上線前擋下來，並說清楚是哪個檔案、哪一筆、哪個欄位。
// checkContent() 是純函式，回傳問題清單；空陣列代表全部合格。
// 當指令跑（npm run build 的第一步）：node scripts/content-check.mjs [資料夾，預設 data/]
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_DATA_DIR = fileURLToPath(new URL("../data", import.meta.url));
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function loadContent(dataDir = DEFAULT_DATA_DIR) {
  // 允許值跟網站程式共用同一份（需要 Node 22.18 以上才能直接讀 .ts）
  const { CATEGORIES, LEVEL_CODES, DIFFICULTIES, SOURCE_PLATFORMS } = await import("../src/lib/site.ts");
  const read = async (name) => JSON.parse(await readFile(join(dataDir, name), "utf8"));
  const [cases, howtos, guides, tools, startPath] = await Promise.all(
    ["cases.json", "howtos.json", "guides.json", "tools.json", "start-path.json"].map(read),
  );
  return {
    categories: CATEGORIES.map((category) => category.name),
    levels: [...LEVEL_CODES],
    difficulties: [...DIFFICULTIES],
    platforms: [...SOURCE_PLATFORMS],
    cases,
    howtos,
    guides,
    tools,
    startPath,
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

export function checkContent(content) {
  const issues = [];
  const caseIds = new Set(content.cases.map((item) => item?.id));
  const missingCase = (caseId) => !caseIds.has(caseId);

  eachItem(issues, "data/cases.json", content.cases, "id", (check) => {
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
    `內容檢查通過：${content.cases.length} 篇案例、${content.howtos.length} 篇做法、${content.guides.length} 篇入門、${content.tools.length} 個工具`,
  );
}

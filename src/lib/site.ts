export const SITE_NAME = "Blue的AI用法集";
export const SITE_TAGLINE = "真實可用的 AI 用法、步驟與提示詞";
export const SITE_DESCRIPTION =
  "Blue的AI用法集收集公開網路上的真實 AI 用法，改寫成繁體中文步驟，並保留原始來源、作者與連結。";

export const CATEGORIES = [
  { slug: "productivity", name: "工作效率", blurb: "會議、待辦、信件與日常工作的整理方法。" },
  { slug: "coding", name: "程式開發", blurb: "用 AI 寫程式、交接進度與守住專案規則。" },
  { slug: "creative", name: "內容創作", blurb: "寫作、改寫與內容製作相關的用法。" },
  { slug: "automation", name: "自動化流程", blurb: "把重複工作交給流程工具，並保留人工確認。" },
  { slug: "learning", name: "學習與研究", blurb: "讀書、課堂筆記、查資料與自我測驗。" },
  { slug: "life", name: "生活應用", blurb: "帳單、採買、健康資料與家庭日常。" },
] as const;

// 內容欄位的允許值。型別（content.ts）和上線前的內容檢查（scripts/content-check.mjs）都讀這裡。
export const LEVEL_CODES = ["L1", "L2", "L3"] as const;
export const DIFFICULTIES = ["入門", "進階", "高手"] as const;
export const SOURCE_PLATFORMS = ["X", "Reddit"] as const;
// 最新消息的快訊分成這三類。
export const NEWS_KINDS = ["馬上可以試", "跟錢有關", "先知道就好"] as const;
// 最新消息的小畫只能從這裡挑，圖在 src/components/NewsArt.tsx。要加新的，兩邊一起加，README 的對照表也要補。
export const NEWS_ARTS = [
  "喇叭",
  "麥克風",
  "相框",
  "場記板",
  "文件",
  "對話框",
  "放大鏡",
  "機器人",
  "火箭",
  "寶箱",
  "禮物",
  "錢幣",
  "手機",
  "電腦",
  "月曆",
  "鎖頭",
  "警示燈",
  "垃圾桶",
] as const;

export type CategoryName = (typeof CATEGORIES)[number]["name"];

export function categoryByName(name: string) {
  return CATEGORIES.find((category) => category.name === name);
}

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug);
}

export const PUBLIC_SITE_URL = "https://blueyongfaji.com";

export function siteUrl(): string {
  const fromEnv = process.env.SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return PUBLIC_SITE_URL;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

import { latestCases } from "@/lib/content";

const all = latestCases();
export const casesByLevel = [
  { level: "L1", label: "L1 入門", blurb: "打開網頁就能用，不用寫程式。" },
  { level: "L2", label: "L2 進階", blurb: "開始用 AI 寫程式或做流程。" },
  { level: "L3", label: "L3 老手", blurb: "讓多個 AI 分工一起做事。" },
].map((group) => ({ ...group, items: all.filter((item) => item.level === group.level) }));

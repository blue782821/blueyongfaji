import casesJson from "../../data/cases.json";
import toolsJson from "../../data/tools.json";
import howtosJson from "../../data/howtos.json";
import guidesJson from "../../data/guides.json";
import startPathJson from "../../data/start-path.json";
import newsJson from "../../data/news.json";
import starterPackJson from "../../data/starter-pack.json";
import { CATEGORIES, type CategoryName, type DIFFICULTIES, type LEVEL_CODES, type NEWS_ARTS, type NEWS_KINDS, type SOURCE_PLATFORMS } from "./site";

export type ContentLevel = (typeof LEVEL_CODES)[number];

export const LEVELS: {
  level: ContentLevel;
  badge: string;
  name: string;
  filter: string;
  description: string;
  short: string;
}[] = [
  {
    level: "L1",
    badge: "L1",
    name: "入門新手",
    filter: "L1 入門新手（推薦先看）",
    description: "還沒用過或剛開始用 AI，想先知道 AI 能幫自己做什麼。",
    short: "第一次用 AI？從這裡開始，打開網頁就能用。",
  },
  {
    level: "L2",
    badge: "L2",
    name: "進階 Vibe Coding",
    filter: "L2 進階 Vibe Coding",
    description: "用過 AI 對話，想讓 AI 幫你動手做東西或把一件重複的事自動化。",
    short: "已經會用對話，想讓 AI 動手做東西或把一件重複的事自動化。",
  },
  {
    level: "L3",
    badge: "L3",
    name: "老手多 AI 協作",
    filter: "L3 老手多 AI 協作",
    description: "已經熟悉 AI，想讓多個 AI 或代理分工、定時自動工作，並由自己審核。",
    short: "熟悉 AI 之後，讓多個工具分工，並由自己審核。",
  },
];

export function levelBadge(level: ContentLevel): string {
  return LEVELS.find((item) => item.level === level)?.badge ?? level;
}

export type UseCase = {
  id: string;
  title: string;
  summary: string;
  category: CategoryName;
  tools: string[];
  difficulty: (typeof DIFFICULTIES)[number];
  level: ContentLevel;
  timeSaved: string | null;
  problem: string;
  steps: string[];
  promptExample?: string;
  /** 放在文章最上面的快速版：自己的標題、說明、提示詞（有獨立的複製鈕）和提醒 */
  quickStart?: {
    title: string;
    intro: string;
    prompt: string;
    reminders: string[];
  };
  tips: string[];
  sourcePlatform: (typeof SOURCE_PLATFORMS)[number];
  sourceAuthor: string;
  sourceUrl: string;
  sourceDate?: string;
  publishedDate: string;
  tags: string[];
};

export type Tool = {
  slug: string;
  name: string;
  officialUrl: string;
  description: string;
  pricing: string;
  pricingCheckedDate: string;
  pricingSource: string;
  category: string;
  isAffiliate: boolean;
  affiliateUrl: string | null;
};

export type HowTo = {
  slug: string;
  question: string;
  summary: string;
  intro: string;
  caseIds: string[];
  steps: string[];
  level: ContentLevel;
};

export type GuideBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "faq"; items: { question: string; answer: string }[] }
  | { type: "prompt"; text: string }
  | { type: "caseLinks"; items: { caseId: string; href: string; text: string }[] }
  | { type: "internalLinks"; items: { href: string; text: string }[] }
  | { type: "sourceLink"; text: string; href: string }
  | {
      type: "newsletterCta";
      position: string;
      heading: string;
      body: string;
      buttonLabel: string;
      href: string;
      note: string;
    };

export type Guide = {
  slug: string;
  type: string;
  level: ContentLevel;
  order: number;
  title: string;
  seoTitle: string;
  description: string;
  audience: string;
  readingTimeMinutes: number;
  publishedDate: string;
  summary: string;
  sections: { id: string; heading: string | null; blocks: GuideBlock[] }[];
  sources: { name: string; url: string; usedFor?: string; checkedDate?: string }[];
  sourcesCheckedDate?: string;
  factsCheckedDate?: string;
};

export type StartPath = {
  id: string;
  path: string;
  level: ContentLevel;
  title: string;
  subtitle: string;
  steps: {
    step: number;
    title: string;
    description: string;
    buttonLabel?: string;
    href?: string;
    links?: { order: number; href: string; label?: string; caseId?: string; pitch?: string; level: ContentLevel }[];
  }[];
  levelFilter: {
    heading: string;
    defaultLevel: string;
    options: { level: string; label: string; description: string }[];
  };
};

export type NewsBase = {
  id: string;
  company: string;
  art: (typeof NEWS_ARTS)[number];
  title: string;
  why: string;
  sourceName: string;
  sourceUrl: string;
  sourceDate: string;
  caseIds?: string[];
  correction?: { date: string; text: string };
};
export type NewsHeadline = NewsBase & { body: string[] };
export type NewsBrief = NewsBase & { kind: (typeof NEWS_KINDS)[number] };
export type NewsDay = { date: string; headline: NewsHeadline; briefs: NewsBrief[] };

const TOOL_ALIASES: Record<string, string> = {
  ChatGPT: "chatgpt",
  Claude: "claude",
  "Claude Code": "claude",
  "Claude Cowork": "claude",
  Gemini: "gemini",
  NotebookLM: "notebooklm",
  n8n: "n8n",
  Perplexity: "perplexity",
  Cursor: "cursor",
  "GitHub Copilot": "github-copilot",
  Gamma: "gamma",
  ElevenLabs: "elevenlabs",
};

export const cases = casesJson as UseCase[];
export const tools = toolsJson as Tool[];
export const howtos = howtosJson as HowTo[];
export const guides = guidesJson as Guide[];
export const startPath = startPathJson as StartPath;
// 新的在前面，資料檔裡怎麼排都沒關係。
export const newsDays = (newsJson as NewsDay[]).toSorted((a, b) => b.date.localeCompare(a.date));

export type StarterPackPlacement = "start" | "why-use-ai" | "choose-first-ai" | "newsletter";

export type StarterPack = {
  id: string;
  name: string;
  price: string;
  portalyUrl: string | null;
  status: string;
  comingSoonLabel: string;
  newsletterCta: string;
  buyCta: string;
  newsletterHref: string;
  placements: Record<
    StarterPackPlacement,
    { heading?: string; body: string; liveBody?: string }
  >;
};

export const starterPack = starterPackJson as StarterPack;

function portalyBuyUrl(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("https://")) return null;
  if (trimmed.includes("[") || trimmed.includes("PORTALY") || trimmed.includes(" ")) return null;
  return trimmed;
}

// status 是 "hidden" 時整張卡片不顯示（目前不賣、也不預告）。
export function starterPackOffer(placement: StarterPackPlacement) {
  if (starterPack.status === "hidden") return null;
  const buyUrl = portalyBuyUrl(starterPack.portalyUrl);
  const comingSoon = starterPack.status === "coming-soon" || !buyUrl;
  const copy = starterPack.placements[placement];
  const body = !comingSoon && copy.liveBody ? copy.liveBody : copy.body;
  return {
    name: starterPack.name,
    comingSoon,
    statusLabel: starterPack.comingSoonLabel,
    heading: copy.heading,
    body,
    cta: comingSoon ? starterPack.newsletterCta : starterPack.buyCta,
    href: comingSoon ? starterPack.newsletterHref : buyUrl ?? starterPack.newsletterHref,
    showCta: placement !== "newsletter" || !comingSoon,
  };
}

export function getCase(id: string): UseCase | undefined {
  return cases.find((item) => item.id === id);
}

export function getTool(slug: string): Tool | undefined {
  return tools.find((item) => item.slug === slug);
}

export function getHowTo(slug: string): HowTo | undefined {
  return howtos.find((item) => item.slug === slug);
}

export function getGuide(slug: string): Guide | undefined {
  return guides.find((item) => item.slug === slug);
}

export function casesAtLevel(level: ContentLevel): UseCase[] {
  return latestCases().filter((item) => item.level === level);
}

export function latestCases(limit?: number): UseCase[] {
  const sorted = [...cases].sort((a, b) => {
    const byDate = b.publishedDate.localeCompare(a.publishedDate);
    if (byDate !== 0) return byDate;
    return (b.sourceDate ?? "").localeCompare(a.sourceDate ?? "");
  });
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export function casesInCategory(name: string): UseCase[] {
  return latestCases().filter((item) => item.category === name);
}

export function toolSlugForName(name: string): string | undefined {
  return TOOL_ALIASES[name];
}

export function casesUsingTool(slug: string): UseCase[] {
  return latestCases().filter((item) => item.tools.some((name) => toolSlugForName(name) === slug));
}

export function relatedCases(current: UseCase, limit = 4): UseCase[] {
  const scored = latestCases()
    .filter((item) => item.id !== current.id)
    .map((item) => {
      let score = 0;
      if (item.category === current.category) score += 3;
      const sharedTools = item.tools.filter((tool) => current.tools.includes(tool)).length;
      score += sharedTools * 2;
      const sharedTags = item.tags.filter((tag) => current.tags.includes(tag)).length;
      score += sharedTags;
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}

export function howtosForCase(caseId: string): HowTo[] {
  return howtos.filter((item) => item.caseIds.includes(caseId));
}

export function toolHref(tool: Tool): string {
  if (tool.isAffiliate && tool.affiliateUrl) return tool.affiliateUrl;
  return tool.officialUrl;
}

export function pageHasAffiliate(toolNames: string[]): boolean {
  return toolNames.some((name) => {
    const slug = toolSlugForName(name);
    const tool = slug ? getTool(slug) : undefined;
    return Boolean(tool?.isAffiliate);
  });
}

export function categoryCounts() {
  return CATEGORIES.map((category) => ({
    ...category,
    count: casesInCategory(category.name).length,
  }));
}

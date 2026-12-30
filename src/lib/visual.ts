import type { CSSProperties } from "react";

export const TOOL_MARKS: Record<string, string> = {
  chatgpt: "GPT",
  claude: "Cl",
  gemini: "Ge",
  notebooklm: "N",
  perplexity: "P",
  cursor: "Cu",
  n8n: "n8",
  "github-copilot": "GH",
  gamma: "Ga",
  elevenlabs: "11",
};

export function toolMark(slug: string, name: string): string {
  return TOOL_MARKS[slug] ?? name.trim().slice(0, 1).toUpperCase();
}

export function isWideMark(mark: string): boolean {
  return mark.length > 1;
}

// 每個工具固定一個顏色，全站的工具標籤都用這一份。新工具沒寫在這裡也會自動分到一個固定的顏色，想指定再加一行。
const TOOL_COLORS: Record<string, string> = {
  ChatGPT: "#10a37f",
  Claude: "#e07b56",
  "Claude Code": "#8f3f24",
  "Claude Cowork": "#f5bfa6",
  Gemini: "#a48bff",
  NotebookLM: "#3949ab",
  Perplexity: "#22c1d6",
  Cursor: "#0f1220",
  n8n: "#ff5c85",
  "GitHub Copilot": "#6e40c9",
  Gamma: "#c026d3",
  ElevenLabs: "#ff8a1f",
  "Grok Bot": "#5b6478",
  "Google Sheets": "#187a37",
  Gmail: "#d93025",
  "Google Calendar": "#4d8ef7",
  "Google Drive": "#fbbc04",
  Telegram: "#8ad4ff",
  "Apple 備忘錄": "#fff07a",
  Notion: "#d6d3cb",
  "OBS Studio": "#5d6b1a",
  "OpenAI GPT-4o mini": "#7fe3c4",
  "OpenAI Whisper": "#b9e34b",
  "個人 AI 代理": "#ffb0dc",
};
const SPARE_COLORS = ["#7a1f4b", "#0b6e78", "#c9a227", "#8c9eff", "#a84300", "#4caf50", "#d7b8ff", "#2f5d8c"];

// 字用墨色或白色，看哪個在底色上比較清楚。
function textOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? "#0f1220" : "#ffffff";
}

// 最新消息的公司標籤：跟自家工具用同一個顏色。沒列出來的公司會自動分到一個固定的顏色。
const COMPANY_TOOLS: Record<string, string> = { OpenAI: "ChatGPT", Google: "Gemini", Anthropic: "Claude", Microsoft: "GitHub Copilot" };

export const companyStyle = (company: string): CSSProperties => toolStyle(COMPANY_TOOLS[company] ?? company);

/** 工具標籤的顏色，放進 style；樣式裡用 --tool（底色）和 --tool-ink（字色）。 */
export function toolStyle(name: string): CSSProperties {
  const key = name.replace(/（.*）$/, "");
  const sum = [...key].reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
  const color = TOOL_COLORS[key] ?? SPARE_COLORS[sum % SPARE_COLORS.length];
  return { "--tool": color, "--tool-ink": textOn(color) } as CSSProperties;
}

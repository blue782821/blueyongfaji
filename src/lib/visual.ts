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

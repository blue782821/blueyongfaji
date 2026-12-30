import { LEVELS, cases, guides, howtos, tools } from "@/lib/content";
import { CATEGORIES, SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

// 建置時就產生好，不在每次請求時運算。
export const dynamic = "force-static";

export async function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    SITE_DESCRIPTION,
    "",
    "本站以繁體中文整理公開來源的 AI 用法。每篇案例都標示來源平台、作者與原始連結。",
    "",
    "## 程度分級",
    "內容依操作門檻分成 L1、L2、L3，而不是只看主題或工具名稱。",
    ...LEVELS.map((level) => `- ${level.badge}（${level.filter}）：${level.description}`),
    "- L1：打開網頁對話、貼上文字或檔案就能完成，不需要寫程式或終端機。",
    "- L2：涉及 Vibe Coding（如 Claude Code、Cursor）或單一自動化工作流（如 n8n）。",
    "- L3：涉及多種 AI 或代理協作、多步驟自主排程，或人工審核佇列。",
    "",
    "## 主要頁面",
    `- 首頁: ${absoluteUrl("/")}`,
    `- 如何開始: ${absoluteUrl("/start")}`,
    ...guides.map((guide) => `- ${guide.title}: ${absoluteUrl(`/guides/${guide.slug}`)}`),
    `- 最新消息（每天的 AI 快報，附原文）: ${absoluteUrl("/news")}`,
    `- 最新案例: ${absoluteUrl("/new")}`,
    `- 分類: ${absoluteUrl("/category")}`,
    `- 工具: ${absoluteUrl("/tools")}`,
    `- 做法: ${absoluteUrl("/how-to")}`,
    `- RSS: ${absoluteUrl("/feed.xml")}`,
    "",
    "## 分類",
    ...CATEGORIES.map((category) => `- ${category.name}: ${absoluteUrl(`/category/${category.slug}`)}`),
    "",
    "## 做法",
    ...howtos.map((item) => `- ${item.question}（${item.level}）: ${absoluteUrl(`/how-to/${item.slug}`)}`),
    "",
    "## 工具",
    ...tools.map((tool) => `- ${tool.name}: ${absoluteUrl(`/tools/${tool.slug}`)}`),
    "",
    "## 案例",
    ...cases.map((item) => `- ${item.title}（${item.level}）: ${absoluteUrl(`/cases/${item.id}`)}`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

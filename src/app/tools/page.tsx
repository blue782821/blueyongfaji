import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { casesUsingTool, tools } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";
import { isWideMark, toolMark, toolStyle } from "@/lib/visual";

export const metadata = pageMetadata({
  title: "AI 工具目錄",
  description: "Blue的AI用法集收錄的 AI 工具、官方連結、價格摘要，以及使用這些工具的案例。",
  path: "/tools",
});

export default function ToolsPage() {
  const affiliate = tools.some((tool) => tool.isAffiliate);
  return (
    <>
      <JsonLd data={collectionJsonLd({ name: "AI 工具目錄", description: "Blue的AI用法集的工具目錄。", path: "/tools" })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "工具", path: "/tools" },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 工具
          </p>
          <h1>AI 工具目錄</h1>
          <p className="lede">每個工具頁會列出官方網站、查核過的價格摘要，以及本站用到它的案例。</p>
        </div>
      </div>
      <div className="wrap page">
        {affiliate ? <p className="note">本頁含聯盟連結。若你透過這些連結購買，本站可能獲得分潤。</p> : null}
        <div className="tools">
          {tools.map((tool) => {
            const mark = toolMark(tool.slug, tool.name);
            return (
              <Link className="tool" href={`/tools/${tool.slug}`} key={tool.slug}>
                <span className={`mono${isWideMark(mark) ? " wide" : ""}`} style={toolStyle(tool.name)} aria-hidden="true">
                  {mark}
                </span>
                <h2>{tool.name}</h2>
                <p>{tool.description}</p>
                <p className="meta">
                  {tool.category} · {casesUsingTool(tool.slug).length} 篇相關案例
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}

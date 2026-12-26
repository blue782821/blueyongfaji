import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { JsonLd } from "@/components/JsonLd";
import { OutboundLink } from "@/components/OutboundLink";
import { casesUsingTool, getTool, toolHref, tools } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";
import { isWideMark, toolMark, toolStyle } from "@/lib/visual";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const count = casesUsingTool(tool.slug).length;
  return pageMetadata({
    title: `${tool.name} 用法與案例`,
    description: `${tool.description} 目前有 ${count} 篇相關案例。`,
    path: `/tools/${tool.slug}`,
  });
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const items = casesUsingTool(tool.slug);
  const href = toolHref(tool);
  const mark = toolMark(tool.slug, tool.name);
  return (
    <>
      <JsonLd
        data={collectionJsonLd({
          name: `${tool.name} 用法`,
          description: tool.description,
          path: `/tools/${tool.slug}`,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "工具", path: "/tools" },
          { name: tool.name, path: `/tools/${tool.slug}` },
        ])}
      />
      <div className="page-hero">
        <div className="wrap tool-hero">
          <span className={`mono-tile${isWideMark(mark) ? " wide" : ""}`} style={toolStyle(tool.name)} aria-hidden="true">
            {mark}
          </span>
          <div>
            <p className="breadcrumbs">
              <Link href="/">首頁</Link> / <Link href="/tools">工具</Link> / {tool.name}
            </p>
            <h1>{tool.name}</h1>
            <p className="lede">{tool.description}</p>
          </div>
        </div>
      </div>
      <div className="wrap page">
        {tool.isAffiliate ? <p className="note">本頁含聯盟連結。若你透過這些連結購買，本站可能獲得分潤。</p> : null}
        <section className="panel">
          <p>
            官方網站：
            <OutboundLink href={href}>
              {tool.officialUrl}
            </OutboundLink>
          </p>
          <p>價格摘要：{tool.pricing}</p>
          <p className="meta">
            價格查核日期：{tool.pricingCheckedDate} ·{" "}
            <OutboundLink href={tool.pricingSource}>
              價格來源
            </OutboundLink>
          </p>
          <p className="note">目前這個連結不是聯盟連結。</p>
        </section>
        <section className="section">
          <h2>使用 {tool.name} 的案例</h2>
          {items.length === 0 ? (
            <p>目前還沒有對應案例。之後新增的內容會列在這裡。</p>
          ) : (
            <div className="cases">
              {items.map((item) => (
                <CaseCard item={item} key={item.id} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

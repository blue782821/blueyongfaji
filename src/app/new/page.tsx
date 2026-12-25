import Link from "next/link";
import { CaseLevelBrowser } from "@/components/CaseLevelBrowser";
import { JsonLd } from "@/components/JsonLd";
import { latestCases } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "最新 AI 用法案例",
  description: "Blue的AI用法集最新上架的 AI 用法案例，依發布日期排列，每篇都附原始來源。",
  path: "/new",
});

export default function NewPage() {
  const items = latestCases();
  return (
    <>
      <JsonLd
        data={collectionJsonLd({
          name: "最新 AI 用法案例",
          description: "Blue的AI用法集最新上架的案例。",
          path: "/new",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "最新案例", path: "/new" },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 最新案例
          </p>
          <h1>最新案例</h1>
          <p className="lede">目前共 {items.length} 篇，全部改寫自公開來源。</p>
        </div>
      </div>
      <div className="wrap page">
        <CaseLevelBrowser items={items} initial="all" />
      </div>
    </>
  );
}

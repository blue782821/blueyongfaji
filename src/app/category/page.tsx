import Link from "next/link";
import { CategoryIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { categoryCounts } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "AI 用法分類",
  description: "依工作效率、程式開發、內容創作、自動化、學習與生活應用瀏覽 AI 用法。",
  path: "/category",
});

export default function CategoryIndexPage() {
  return (
    <>
      <JsonLd data={collectionJsonLd({ name: "AI 用法分類", description: "Blue的AI用法集的分類入口。", path: "/category" })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "分類", path: "/category" },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 分類
          </p>
          <h1>分類</h1>
          <p className="lede">先選一個使用情境，再看對應的真實案例。</p>
        </div>
      </div>
      <div className="wrap page">
        <div className="cats">
          {categoryCounts().map((category) => (
            <Link className={`cat-tile ${category.slug}`} href={`/category/${category.slug}`} key={category.slug}>
              <span className="cat-ico">
                <CategoryIcon slug={category.slug} />
              </span>
              <h2>{category.name}</h2>
              <p>{category.blurb}</p>
              <span className="count">{category.count} 篇案例</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

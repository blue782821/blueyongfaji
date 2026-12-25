import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { CategoryIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterForm } from "@/components/NewsletterForm";
import { casesInCategory } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";
import { CATEGORIES, categoryBySlug } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return {};
  const count = casesInCategory(category.name).length;
  return pageMetadata({
    title: `${category.name}的 AI 用法`,
    description: `${category.blurb}目前收錄 ${count} 篇公開來源案例。`,
    path: `/category/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  const items = casesInCategory(category.name);
  return (
    <>
      <JsonLd
        data={collectionJsonLd({
          name: `${category.name}的 AI 用法`,
          description: category.blurb,
          path: `/category/${category.slug}`,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "分類", path: "/category" },
          { name: category.name, path: `/category/${category.slug}` },
        ])}
      />
      <div className={`page-hero ${category.slug}`}>
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / <Link href="/category">分類</Link> / {category.name}
          </p>
          <p className="meta">
            <span className="cat-pill">
              <CategoryIcon slug={category.slug} />
              {category.name}
            </span>
          </p>
          <h1>{category.name}</h1>
          <p className="lede">{category.blurb}</p>
        </div>
      </div>
      <div className="wrap page">
        {items.length === 0 ? (
          <p>這個分類還沒有上架案例。之後新增的內容會出現在這裡。</p>
        ) : (
          <div className="cases">
            {items.map((item) => (
              <CaseCard item={item} key={item.id} />
            ))}
          </div>
        )}
        <div className="section">
          <NewsletterForm source={`category:${category.slug}`} />
        </div>
      </div>
    </>
  );
}

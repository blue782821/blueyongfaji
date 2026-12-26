import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { GuideBlocks } from "@/components/GuideBlocks";
import { GuideCard } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { LevelBadge } from "@/components/LevelBadge";
import { NewsletterForm } from "@/components/NewsletterForm";
import { StarterPackCard } from "@/components/StarterPackCard";
import { OutboundLink } from "@/components/OutboundLink";
import { getCase, getGuide, guides, startPath } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteUrl, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.seoTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    type: "article",
  });
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const checkedDate = guide.sourcesCheckedDate ?? guide.factsCheckedDate ?? "2026-12-23";
  const faqItems = guide.sections.flatMap((section) =>
    section.blocks.flatMap((block) => (block.type === "faq" ? block.items : [])),
  );
  const otherGuide = guides.find((item) => item.slug !== guide.slug);
  const firstCaseId = startPath.steps.find((step) => step.step === 3)?.links?.[0]?.caseId;
  const firstCase = firstCaseId ? getCase(firstCaseId) : undefined;
  const toc = [
    ...guide.sections.filter((section) => section.heading).map((section) => ({ href: `#${section.id}`, label: section.heading as string })),
    { href: "#sources", label: "資料來源" },
  ];

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedDate,
    inLanguage: "zh-Hant",
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
    mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
  };

  return (
    <>
      <JsonLd data={article} />
      {faqItems.length > 0 ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          }}
        />
      ) : null}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "如何開始", path: "/start" },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / <Link href="/start">如何開始</Link> / 入門指南
          </p>
          <p className="meta">
            <LevelBadge level={guide.level} />
            <span>約 {guide.readingTimeMinutes} 分鐘</span>
          </p>
          <h1>{guide.title}</h1>
          <p className="lede">{guide.summary}</p>
        </div>
      </div>
      <div className="wrap page">
        <div className="article-layout">
          <article className="article-card">
            <p className="note">適合：{guide.audience}</p>
            {guide.sections.map((section) => (
              <section id={section.id} key={section.id}>
                {section.heading ? <h2>{section.heading}</h2> : null}
                <GuideBlocks blocks={section.blocks} guideSlug={guide.slug} />
              </section>
            ))}
            <section id="sources">
              <h2>資料來源</h2>
              <p className="note">查核日期：{checkedDate}</p>
              <ul>
                {guide.sources.map((source) => (
                  <li key={source.url}>
                    <OutboundLink href={source.url}>
                      {source.name}
                    </OutboundLink>
                    {source.usedFor ? `：${source.usedFor}` : null}
                    {source.checkedDate ? `（查核 ${source.checkedDate}）` : null}
                  </li>
                ))}
              </ul>
            </section>
            {guide.slug === "why-use-ai" || guide.slug === "choose-first-ai" ? (
              <StarterPackCard placement={guide.slug} />
            ) : null}
          </article>
          <aside className="aside">
            <NewsletterForm
              source={`guide-aside:${guide.slug}`}
              variant="aside"
              heading="每週新手精選"
              body="一封白話整理，不推銷。"
              note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
            />
            <nav className="toc" aria-label="本頁內容">
              <h2>本頁目錄</h2>
              <ol>
                {toc.map((entry) => (
                  <li key={entry.href}>
                    <a href={entry.href}>{entry.label}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        </div>

        <section className="section">
          <div className="section-head">
            <h2>下一步推薦</h2>
          </div>
          <div className="next-grid">
            {otherGuide ? <GuideCard guide={otherGuide} index={otherGuide.order} /> : null}
            {firstCase ? <CaseCard item={firstCase} /> : null}
          </div>
        </section>
      </div>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { JsonLd } from "@/components/JsonLd";
import { LevelBadge } from "@/components/LevelBadge";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getCase, getHowTo, howtos } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return howtos.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = getHowTo(slug);
  if (!item) return {};
  return pageMetadata({
    title: item.question,
    description: item.summary,
    path: `/how-to/${item.slug}`,
  });
}

export default async function HowToPage({ params }: Props) {
  const { slug } = await params;
  const item = getHowTo(slug);
  if (!item) notFound();
  const related = item.caseIds.map((id) => getCase(id)).filter((entry) => entry !== undefined);
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.summary },
      },
    ],
  };
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: item.question,
    description: item.summary,
    url: absoluteUrl(`/how-to/${item.slug}`),
    step: item.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text: step,
    })),
  };
  return (
    <>
      <JsonLd data={faq} />
      <JsonLd data={howTo} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "做法", path: "/how-to" },
          { name: item.question, path: `/how-to/${item.slug}` },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / <Link href="/how-to">做法</Link>
          </p>
          <p className="meta">
            <LevelBadge level={item.level} />
          </p>
          <h1>{item.question}</h1>
          <p className="lede">{item.intro}</p>
        </div>
      </div>
      <div className="wrap page">
        <div className="article-card">
          <ol className="steps">
            {item.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <section className="section">
          <div className="section-head">
            <h2>對應案例</h2>
          </div>
          <div className="cases">
            {related.map((entry) => (
              <CaseCard item={entry} key={entry.id} />
            ))}
          </div>
        </section>
        <NewsletterForm source={`howto:${item.slug}`} variant="band" note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。" />
      </div>
    </>
  );
}

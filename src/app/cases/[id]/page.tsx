import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/CaseCard";
import { GuideCard } from "@/components/GuideCard";
import { CategoryIcon, ExtIcon, NoteIcon, ProblemIcon, StepsIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { LevelBadge } from "@/components/LevelBadge";
import { NewsletterForm } from "@/components/NewsletterForm";
import { OutboundLink } from "@/components/OutboundLink";
import { PromptCopy } from "@/components/PromptCopy";
import { QuickStart } from "@/components/QuickStart";
import { SponsorSlot } from "@/components/SponsorSlot";
import {
  cases,
  getCase,
  getTool,
  guides,
  howtosForCase,
  pageHasAffiliate,
  relatedCases,
  startPath,
  toolSlugForName,
} from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteUrl, categoryByName, siteUrl } from "@/lib/site";
import { toolStyle } from "@/lib/visual";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return cases.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const item = getCase(id);
  if (!item) return {};
  return pageMetadata({
    title: item.title,
    description: item.summary,
    path: `/cases/${item.id}`,
    type: "article",
  });
}

export default async function CasePage({ params }: Props) {
  const { id } = await params;
  const item = getCase(id);
  if (!item) notFound();
  const category = categoryByName(item.category);
  const related = relatedCases(item);
  const questions = howtosForCase(item.id);
  const affiliate = pageHasAffiliate(item.tools);
  const slug = category?.slug ?? "";
  const nextGuide = guides.find((guide) => guide.level === "L1") ?? guides[0];
  const fallbackCaseId = startPath.steps.find((step) => step.step === 3)?.links?.[0]?.caseId;
  const nextCase = related.find((entry) => entry.id !== item.id) ?? (fallbackCaseId ? getCase(fallbackCaseId) : undefined);

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.summary,
    datePublished: item.publishedDate,
    inLanguage: "zh-Hant",
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
    mainEntityOfPage: absoluteUrl(`/cases/${item.id}`),
    citation: item.sourceUrl,
    isBasedOn: item.sourceUrl,
  };

  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: item.title,
    description: item.summary,
    step: item.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text: step,
    })),
  };

  const toc = [
    ...(item.quickStart ? [{ href: "#quick", label: "40 秒快速版" }] : []),
    { href: "#problem", label: "遇到的問題" },
    { href: "#steps", label: "他們怎麼做" },
    ...(item.promptExample ? [{ href: "#prompt", label: "可以先試的提示詞" }] : []),
    { href: "#notes", label: "值得注意" },
    ...(questions.length > 0 ? [{ href: "#howto", label: "相關做法" }] : []),
    { href: "#source", label: "原始來源" },
    { href: "#tools", label: "使用工具" },
  ];

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={howTo} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: item.category, path: category ? `/category/${category.slug}` : "/category" },
          { name: item.title, path: `/cases/${item.id}` },
        ])}
      />
      <div className={`case-hero ${slug}`.trim()}>
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link>
            {" / "}
            {category ? <Link href={`/category/${category.slug}`}>{item.category}</Link> : item.category}
            {" / 案例"}
          </p>
          <p className="meta">
            {category ? (
              <Link className="cat-pill" href={`/category/${category.slug}`}>
                <CategoryIcon slug={category.slug} />
                {item.category}
              </Link>
            ) : (
              item.category
            )}
            <LevelBadge level={item.level} />
            {item.timeSaved ? <span>{item.timeSaved}</span> : null}
          </p>
          <h1>{item.title}</h1>
          <p className="lede">{item.summary}</p>
        </div>
      </div>
      <div className="wrap">
        <article className={slug}>
          <div className="case-layout">
            <div className="case-body">
              {affiliate ? <p className="note">本文含聯盟連結。若你透過這些連結購買，本站可能獲得分潤。</p> : null}

              {item.quickStart ? <QuickStart quick={item.quickStart} /> : null}

              <section className="section-problem" id="problem">
                <h2>
                  <ProblemIcon />
                  遇到的問題
                </h2>
                <div className="problem">
                  <p>{item.problem}</p>
                </div>
              </section>

              <section id="steps">
                <h2>
                  <StepsIcon />
                  他們怎麼做
                </h2>
                <ol className="steps">
                  {item.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>

              {item.promptExample ? <PromptCopy text={item.promptExample} /> : null}

              <section id="notes">
                <h2>
                  <NoteIcon />
                  值得注意
                </h2>
                <ul className="notes">
                  {item.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </section>

              <NewsletterForm
                source={`case-inline:${item.id}`}
                variant="inline"
                heading="每週新手 AI 精選"
                body="一封白話整理，不推銷、不洗版。"
                note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
              />

              {questions.length > 0 ? (
                <section className="related-howto" id="howto">
                  <h2>相關做法</h2>
                  {questions.map((question) => (
                    <p key={question.slug}>
                      <Link href={`/how-to/${question.slug}`}>{question.question}</Link>
                    </p>
                  ))}
                </section>
              ) : null}

              <section className="source-box" id="source">
                <h2>原始來源</h2>
                <dl>
                  <dt>來源平台</dt>
                  <dd>{item.sourcePlatform}</dd>
                  <dt>作者</dt>
                  <dd>{item.sourceAuthor}</dd>
                  {item.sourceDate ? (
                    <>
                      <dt>原文日期</dt>
                      <dd>{item.sourceDate}</dd>
                    </>
                  ) : null}
                </dl>
                <p style={{ margin: "0 0 .6rem" }}>
                  <OutboundLink href={item.sourceUrl}>
                    <span className="source-link">
                      閱讀原始貼文 <ExtIcon />
                    </span>
                  </OutboundLink>
                </p>
                <p className="note">本頁是依公開來源改寫的繁體中文整理，不是原文轉載。</p>
              </section>
              <section className="aside-tools" id="tools">
                <h2>使用工具</h2>
                <div className="chips">
                  {item.tools.map((name) => {
                    const toolSlug = toolSlugForName(name);
                    const tool = toolSlug ? getTool(toolSlug) : undefined;
                    if (tool) {
                      return (
                        <Link className="chip" href={`/tools/${tool.slug}`} key={name} style={toolStyle(name)}>
                          {name}
                        </Link>
                      );
                    }
                    return (
                      <span className="chip" key={name} style={toolStyle(name)}>
                        {name}
                      </span>
                    );
                  })}
                </div>
              </section>

              <SponsorSlot place="案例頁" />
            </div>
            <aside className="aside">
              <NewsletterForm
                source={`case-aside:${item.id}`}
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

          <NewsletterForm
            source={`case:${item.id}`}
            variant="band"
            note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
          />

          <section className="section case-after">
            <div className="section-head">
              <h2>下一步推薦</h2>
            </div>
            <div className="next-grid">
              {nextGuide ? <GuideCard guide={nextGuide} index={nextGuide.order} /> : null}
              {nextCase && nextCase.id !== item.id ? <CaseCard item={nextCase} /> : null}
            </div>
          </section>
        </article>
      </div>
    </>
  );
}

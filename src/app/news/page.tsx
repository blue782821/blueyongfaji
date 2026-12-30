import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { OutboundLink } from "@/components/OutboundLink";
import { getCase, newsDays, type NewsBase } from "@/lib/content";
import { newsDateLabel, shortDate } from "@/lib/news";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";
import { NEWS_KINDS } from "@/lib/site";
import { companyStyle } from "@/lib/visual";
import "./news.css";

const DESCRIPTION = "每天整理一般人用得到的 AI 最新消息，用白話說明發生什麼事、跟你有什麼關係，每則都附原文連結和日期";

export const metadata = pageMetadata({ title: "AI 最新消息", description: DESCRIPTION, path: "/news" });

// kind 是 null 代表頭條。
function NewsItem({ item, kind, body = [] }: { item: NewsBase; kind: (typeof NEWS_KINDS)[number] | null; body?: string[] }) {
  const related = (item.caseIds ?? []).flatMap((id) => getCase(id) ?? []);
  return (
    <article className={kind ? "news-item" : "news-item lead"} id={`news-${item.id}`}>
      <p className="news-tags">
        <span className={kind ? `news-kind k${NEWS_KINDS.indexOf(kind)}` : "news-kind top"}>{kind ?? "頭條"}</span>
        <span className="news-co" style={companyStyle(item.company)}>
          {item.company}
        </span>
      </p>
      <h3>{item.title}</h3>
      {body.map((sentence) => <p key={sentence}>{sentence}</p>)}
      <p className="news-why">
        <b>跟你有什麼關係</b>
        {item.why}
      </p>
      {item.correction && (
        <p className="news-fix">
          <b>{shortDate(item.correction.date)} 更正</b>
          {item.correction.text}
        </p>
      )}
      <p className="news-links">
        <OutboundLink href={item.sourceUrl}>
          看原文：{item.sourceName}・{shortDate(item.sourceDate)} ↗
        </OutboundLink>
        {related.map((entry) => (
          <Link href={`/cases/${entry.id}`} key={entry.id}>
            相關用法：{entry.title} →
          </Link>
        ))}
      </p>
    </article>
  );
}

// ponytail: 全部的日期放同一頁。一年大約 365 天，頁面太重時再按月份拆開。
export default function NewsPage() {
  return (
    <>
      <JsonLd data={collectionJsonLd({ name: "AI 最新消息", description: DESCRIPTION, path: "/news" })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "最新消息", path: "/news" },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 最新消息
          </p>
          <h1>最新消息</h1>
          <p className="lede">挑一般人用得到的 AI 消息，用白話講，每則都附原文</p>
        </div>
      </div>
      <div className="wrap page">
        {newsDays.length === 0 && (
          <p className="lede">
            第一份快報正在準備，先看看 <Link href="/new">最新用法</Link>
          </p>
        )}
        {newsDays.map((day) => (
          <section className="news-day" id={day.date} key={day.date} aria-labelledby={`t-${day.date}`}>
            <h2 id={`t-${day.date}`}>
              <a href={`#${day.date}`}>
                <small>{day.date.slice(0, 4)}</small>
                <time dateTime={day.date}>{newsDateLabel(day.date)}</time>
              </a>
            </h2>
            <div>
              <NewsItem item={day.headline} kind={null} body={day.headline.body} />
              {day.briefs.map((item) => (
                <NewsItem item={item} kind={item.kind} key={item.id} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { NewsArt, TapeRoll } from "@/components/NewsArt";
import { NewsTitle } from "@/components/NewsTitle";
import { OutboundLink } from "@/components/OutboundLink";
import { getCase, newsDays, type NewsBase, type NewsBrief, type NewsHeadline } from "@/lib/content";
import { newsDateLabel, shortDate } from "@/lib/news";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";
import { companyStyle } from "@/lib/visual";
import "@/components/news-tape.css";
import "./news.css";

const DESCRIPTION = "每天整理一般人用得到的 AI 最新消息，用白話說明發生什麼事、跟你有什麼關係，每則都附原文連結和日期";

export const metadata = pageMetadata({ title: "AI 最新消息", description: DESCRIPTION, path: "/news" });

function Tags({ item, label }: { item: NewsBase; label: string }) {
  return (
    <p className="news-tags">
      <span className="news-kind">{label}</span>
      <span className="news-co" style={companyStyle(item.company)}>
        {item.company}
      </span>
    </p>
  );
}

function Rest({ item }: { item: NewsBase }) {
  const related = (item.caseIds ?? []).flatMap((id) => getCase(id) ?? []);
  return (
    <>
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
    </>
  );
}

function Headline({ item }: { item: NewsHeadline }) {
  return (
    <article className="news-item lead" id={`news-${item.id}`}>
      <div className="news-lead-strip tape tape-top">
        <div>
          <Tags item={item} label="頭條" />
          <NewsTitle>{item.title}</NewsTitle>
        </div>
        <NewsArt name={item.art} />
      </div>
      <ul className="news-body">
        {item.body.map((sentence) => (
          <li key={sentence}>{sentence}</li>
        ))}
      </ul>
      <Rest item={item} />
    </article>
  );
}

function Brief({ item, index }: { item: NewsBrief; index: number }) {
  return (
    <article className="news-item news-brief" id={`news-${item.id}`}>
      <div className={`news-pic tape tape-${index}`}>
        <NewsArt name={item.art} />
      </div>
      <div>
        <Tags item={item} label={item.kind} />
        <NewsTitle>{item.title}</NewsTitle>
        <Rest item={item} />
      </div>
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
      <div className="page-hero news-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 最新消息
          </p>
          <h1>最新消息</h1>
        </div>
        <div className="news-hero-strip">
          <p className="tape tape-0">挑一般人用得到的 AI 消息，用白話講，每則都附原文</p>
          <TapeRoll className="news-roll tape-0" />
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
              <a className="tape tape-ink" href={`#${day.date}`}>
                <small>{day.date.slice(0, 4)}</small>
                <time dateTime={day.date}>{newsDateLabel(day.date)}</time>
              </a>
            </h2>
            <div>
              <Headline item={day.headline} />
              {day.briefs.map((item, index) => (
                <Brief item={item} index={index} key={item.id} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

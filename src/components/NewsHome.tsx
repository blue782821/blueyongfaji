import localFont from "next/font/local";
import Link from "next/link";
import { NewsArt, TapeRoll } from "@/components/NewsArt";
import { NewsFresh } from "@/components/NewsFresh";
import { NewsTitle } from "@/components/NewsTitle";
import { OutboundLink } from "@/components/OutboundLink";
import type { NewsBase, NewsDay } from "@/lib/content";
import { expiresAt, newsDateLabel, shortDate } from "@/lib/news";
import { playStrips } from "@/lib/strips";
import "./news-tape.css";

// 只含「AI 快報」和三個分類名稱用到的字。改了這些字要重新產生字型檔，不然新的字會用內文字型顯示。
const title = localFont({ src: "../app/fonts/chiron-goround-news.woff2", weight: "900", variable: "--hc-now-display" });

const SECTION_ID = "ai-news";

function Source({ item }: { item: NewsBase }) {
  return (
    <OutboundLink className="hc-now-src" href={item.sourceUrl}>
      {item.sourceName}・{shortDate(item.sourceDate)} ↗
    </OutboundLink>
  );
}

function Correction({ item }: { item: NewsBase }) {
  if (!item.correction) return null;
  return (
    <p className="hc-now-fix">
      更正 {shortDate(item.correction.date)}：{item.correction.text}
    </p>
  );
}

export function NewsHome({ day }: { day: NewsDay }) {
  const { headline, briefs } = day;
  return (
    <NewsFresh date={day.date} sectionId={SECTION_ID}>
      <section className={`hc-now ${title.variable}`} id={SECTION_ID} aria-labelledby="hc-now-title" suppressHydrationWarning>
        {/* 過期的快報在畫出來之前就先藏起來，不會閃一下才消失 */}
        <script dangerouslySetInnerHTML={{ __html: `if(Date.now()>=${expiresAt(day.date)})document.currentScript.parentElement.hidden=true` }} />
        <div className="hc-wrap hc-now-head">
          <div>
            <h2 id="hc-now-title">AI 快報</h2>
            <time dateTime={day.date}>{newsDateLabel(day.date)}</time>
          </div>
          <TapeRoll className="hc-now-roll small tape-top" />
        </div>
        <div className="hc-now-strip top" data-strip="" suppressHydrationWarning>
          <div className="tape tape-top">
            <NewsTitle>{headline.title}</NewsTitle>
          </div>
        </div>
        <div className="hc-wrap hc-now-notes" data-strip="" suppressHydrationWarning>
          <ul>
            {headline.body.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
          <p className="hc-now-foot">
            <b>{headline.why}</b>
            <Source item={headline} />
          </p>
          <Correction item={headline} />
        </div>
        {briefs.map((item, index) => (
          <div className={`hc-now-strip s${index}`} data-strip="" key={item.id} suppressHydrationWarning>
            <div className={`tape tape-${index}`}>
              <NewsArt name={item.art} />
              <div>
                <NewsTitle>{item.title}</NewsTitle>
                <p>{item.why}</p>
                <p className="hc-now-meta">
                  <span className="hc-now-kind">{item.kind}</span>
                  <Source item={item} />
                </p>
                <Correction item={item} />
              </div>
            </div>
            {index === briefs.length - 1 && <TapeRoll className={`hc-now-roll tape-${index}`} />}
          </div>
        ))}
        <div className="hc-wrap hc-now-more">
          <Link href="/news">看前幾天的消息 →</Link>
        </div>
        {/* 畫出來之前先把膠帶收好，捲到再拉出來 */}
        <script dangerouslySetInnerHTML={{ __html: `(${playStrips.toString()})(document.currentScript.parentElement)` }} />
      </section>
    </NewsFresh>
  );
}

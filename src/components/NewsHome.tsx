import localFont from "next/font/local";
import Link from "next/link";
import { NewsFresh } from "@/components/NewsFresh";
import { OutboundLink } from "@/components/OutboundLink";
import type { NewsBase, NewsDay } from "@/lib/content";
import { expiresAt, newsDateLabel, shortDate } from "@/lib/news";
import { NEWS_KINDS } from "@/lib/site";
import { companyStyle } from "@/lib/visual";

// 只含「AI 快報」和三個分類名稱用到的字。改了這些字要重新產生字型檔，不然新的字會用內文字型顯示。
const title = localFont({ src: "../app/fonts/chiron-goround-news.woff2", weight: "900", variable: "--hc-now-display" });

function Foot({ item }: { item: NewsBase }) {
  return (
    <>
      <span className="hc-now-why">{item.why}</span>
      <span className="hc-now-src">
        {item.sourceName}・{shortDate(item.sourceDate)} ↗
      </span>
      {item.correction && (
        <span className="hc-now-fix">
          更正 {shortDate(item.correction.date)}：{item.correction.text}
        </span>
      )}
    </>
  );
}

export function NewsHome({ day }: { day: NewsDay }) {
  const { headline, briefs } = day;
  const kinds = NEWS_KINDS.map((kind, index) => ({ kind, index, items: briefs.filter((item) => item.kind === kind) })).filter(({ items }) => items.length > 0);
  return (
    <NewsFresh date={day.date}>
      <section className={`hc-now ${title.variable}`} aria-labelledby="hc-now-title" suppressHydrationWarning>
        {/* 過期的快報在畫出來之前就先藏起來，不會閃一下才消失 */}
        <script dangerouslySetInnerHTML={{ __html: `if(Date.now()>=${expiresAt(day.date)})document.currentScript.parentElement.hidden=true` }} />
        <div className="hc-wrap">
          <div className="hc-now-grid">
            <div className="hc-now-lead">
              <div className="hc-now-top">
                <h2 id="hc-now-title">AI 快報</h2>
                <time dateTime={day.date}>{newsDateLabel(day.date)}</time>
              </div>
              <OutboundLink href={headline.sourceUrl}>
                <b className="hc-now-co" style={companyStyle(headline.company)}>
                  {headline.company}
                </b>
                <strong>{headline.title}</strong>
                <span className="hc-now-body">
                  {headline.body.map((sentence) => (
                    <span key={sentence}>{sentence}</span>
                  ))}
                </span>
                <Foot item={headline} />
              </OutboundLink>
            </div>
            {kinds.length > 0 && (
              <div className="hc-now-kinds">
                {kinds.map(({ kind, index, items }) => (
                  <div className={`hc-now-kind k${index}`} key={kind}>
                    <h3>{kind}</h3>
                    <ul>
                      {items.map((item) => (
                        <li key={item.id}>
                          <OutboundLink href={item.sourceUrl}>
                            <strong>{item.title}</strong>
                            <Foot item={item} />
                          </OutboundLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="hc-now-more">
            <Link href="/news">看前幾天的消息 →</Link>
          </p>
        </div>
      </section>
    </NewsFresh>
  );
}

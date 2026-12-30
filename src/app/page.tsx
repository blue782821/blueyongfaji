import localFont from "next/font/local";
import Link from "next/link";
import { FocusCursor } from "@/components/FocusCursor";
import { GuideHomeTitle, HOME_COPY } from "@/components/GuideCard";
import { HomeLibrary } from "@/components/HomeLibrary";
import { CategoryIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { NewsHome } from "@/components/NewsHome";
import { NewsletterForm } from "@/components/NewsletterForm";
import { StartPath } from "@/components/StartPath";
import { cases, categoryCounts, getCase, guides, howtos, latestCases, newsDays, startPath, tools } from "@/lib/content";
import { pageMetadata, websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { isWideMark, toolMark, toolStyle } from "@/lib/visual";
import "./home.css";

// 只含首頁大標題用到的字，所以檔案很小。大標題加了新的字，要重新產生這個字型檔，不然那個字會用內文字型顯示。
const display = localFont({ src: "./fonts/chiron-goround-home.woff2", weight: "900", variable: "--hc-display" });

export const metadata = pageMetadata({
  title: `${SITE_NAME}｜真實 AI 用法與提示詞`,
  description: SITE_DESCRIPTION,
  path: "/",
});

const FEATURED: Record<string, { cover: string; title: string }> = {
  "meeting-notes-to-action-items-prompt": { cover: "/home/cover-meeting.svg", title: "會議紀錄變待辦清單" },
  "chatgpt-household-meal-planning": { cover: "/home/cover-dinner.svg", title: "排好一週家庭晚餐" },
  "perplexity-deep-research-everyday-workflow": { cover: "/home/cover-research.svg", title: "查資料還附上來源" },
};
const ON_AIR_STEPS = ["準備好會議紀錄文字", "先設定 AI 的角色", "要求它只列出具體任務", "規定負責人不明時怎麼寫"];

function featuredCases() {
  const links = startPath.steps.flatMap((step) => step.links ?? []);
  return links.flatMap((link) => {
    const item = link.caseId ? getCase(link.caseId) : undefined;
    const look = link.caseId ? FEATURED[link.caseId] : undefined;
    return item && look ? [{ item, pitch: link.pitch ?? item.summary, ...look }] : [];
  });
}

export default function HomePage() {
  const [onAir, ...next] = featuredCases();
  const library = latestCases().map(({ id, title, summary, category, tools, level }) => ({ id, title, summary, category, tools, level }));
  const flagships = [...guides].sort((a, b) => a.order - b.order);
  return (
    <div className={`hc ${display.variable}`}>
      <JsonLd data={websiteJsonLd()} />

      <section className="hc-hero" id="start">
        <div className="hc-wrap hc-hero-grid">
          <div className="hc-hero-text">
            <p className="hc-rec">
              <i aria-hidden="true" />
              <b>REC</b>
              <span>轉播攝影師 → AI 新手引路人</span>
            </p>
            <h1>
              從零開始用 AI，
              <br />
              不要成為那個
              <br />
              <span className="hc-focus">被取代的人</span>
            </h1>
            <div className="hc-blue">
              <img src="/blue-avatar.jpg" alt="Blue 創作者頭像" width={72} height={72} />
              <div>
                <p>我是 Blue，一個轉播攝影師，今年四月才開始碰 AI 的程式小白。</p>
                <p>我不是工程師，所以你最先卡關的問題我都懂——照步驟跟著做，一起踏進 AI 的世界。</p>
              </div>
            </div>
            <p className="hc-cta">
              <Link className="hc-btn" href={`/cases/${onAir.item.id}`}>
                從第一篇開始・{onAir.item.level}
              </Link>
              <a className="hc-all" href="#library">
                看全部 {cases.length} 篇 →
              </a>
            </p>
          </div>

          <article className="hc-onair">
            <p className="hc-onair-bar">
              <b>現在播出</b>
              <span>
                {onAir.item.level}・{onAir.item.tools[0]}
              </span>
            </p>
            <Link className="hc-monitor" href={`/cases/${onAir.item.id}`} aria-label={onAir.title}>
              <img src={onAir.cover} alt="" width={640} height={360} fetchPriority="high" />
            </Link>
            <h2>
              <Link href={`/cases/${onAir.item.id}`}>{onAir.item.title}</Link>
            </h2>
            <ol>
              {ON_AIR_STEPS.map((step, index) => (
                <li key={step}>
                  <span>步驟 {index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </article>

          <div className="hc-gate" id="guides">
            <img src="/home/ballpark.svg" alt="" width={1150} height={480} />
            <div className="hc-gate-text">
              <p className="hc-ch">CH 01–02 · NON-ENGINEER GUIDE</p>
              <strong className="hc-gate-title">第一次進場？</strong>
              <StartPath compact />
            </div>
            {flagships.map((guide, index) => (
              <Link className="hc-guide" href={`/guides/${guide.slug}`} key={guide.slug}>
                <span className="hc-ch">
                  CH 0{index + 1} · {guide.readingTimeMinutes} MIN
                </span>
                <strong>
                  <GuideHomeTitle guide={guide} />
                </strong>
                <span className="hc-guide-foot">
                  <span>{HOME_COPY[guide.slug]?.blurb ?? guide.summary}</span>
                  <span>{guide.readingTimeMinutes} 分鐘</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {newsDays[0] && <NewsHome day={newsDays[0]} />}

      <section className="hc-picks" aria-labelledby="hc-picks-title">
        <div className="hc-wrap">
          <div className="hc-head">
            <h2 id="hc-picks-title">接著試這兩篇</h2>
            <p>跟上面那篇一樣，貼上文字就能開始。</p>
          </div>
          <div className="hc-covers">
            {next.map(({ item, pitch, cover, title }) => (
              <Link className="hc-cover" href={`/cases/${item.id}`} key={item.id}>
                <img src={cover} alt="" width={640} height={360} loading="lazy" />
                <span className="hc-tag">
                  <b>{item.level}</b>
                  <em>{item.difficulty}</em>
                  {item.tools[0]}
                </span>
                <strong>{title}</strong>
                <span className="hc-pitch">{pitch}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeLibrary items={library} />

      <div className="hc-news">
        <div className="hc-wrap">
          <img src="/home/mail.svg" alt="" width={380} height={350} loading="lazy" />
          <NewsletterForm
            source="home"
            variant="home"
            heading="每週 1 封 Blue 精選 AI 用法"
            body="寫給非工程師的白話整理，不推銷、隨時可以退訂"
            buttonLabel="免費訂閱"
            placeholder="你的 Email"
            note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
          />
        </div>
      </div>

      <section className="hc-more">
        <div className="hc-wrap">
          <h2>依分類找用法</h2>
          <div className="hc-cats">
            {categoryCounts().map((category) => (
              <Link className={`hc-cat ${category.slug}`} href={`/category/${category.slug}`} key={category.slug}>
                <CategoryIcon slug={category.slug} />
                <h3>{category.name}</h3>
                <span>{category.count} 篇</span>
              </Link>
            ))}
          </div>

          <div className="hc-two">
            <div>
              <div className="hc-subhead">
                <h2>常見問題做法</h2>
                <Link href="/how-to">全部做法</Link>
              </div>
              <div className="hc-howto">
                {howtos.slice(0, 4).map((item) => (
                  <Link href={`/how-to/${item.slug}`} key={item.slug}>
                    <h3>{item.question}</h3>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <div className="hc-subhead">
                <h2>AI 工具目錄</h2>
                <Link href="/tools">看全部工具</Link>
              </div>
              <div className="hc-tools">
                {tools.map((tool) => {
                  const mark = toolMark(tool.slug, tool.name);
                  return (
                    <Link href={`/tools/${tool.slug}`} key={tool.slug}>
                      <span className={isWideMark(mark) ? "wide" : undefined} style={toolStyle(tool.name)} aria-hidden="true">
                        {mark}
                      </span>
                      <h3>{tool.name}</h3>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FocusCursor />
    </div>
  );
}

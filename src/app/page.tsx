import Link from "next/link";
import { CaseLevelBrowser } from "@/components/CaseLevelBrowser";
import { CategoryIcon } from "@/components/Icons";
import { GuideCard } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SearchBox } from "@/components/SearchBox";
import { SponsorSlot } from "@/components/SponsorSlot";
import { StartPath } from "@/components/StartPath";
import { PrototypeHome } from "@/components/prototype-home";
import { categoryCounts, guides, howtos, latestCases, tools } from "@/lib/content";
import { pageMetadata, websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { isWideMark, toolMark } from "@/lib/visual";

export const metadata = pageMetadata({
  title: `${SITE_NAME}｜真實 AI 用法與提示詞`,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  if (process.env.NODE_ENV !== "production") return <PrototypeHome />;
  const latest = latestCases();
  const flagships = [...guides].sort((a, b) => a.order - b.order);
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <div className="hero-band" id="start">
        <div className="wrap stage">
          <span className="vf tl" aria-hidden="true" />
          <span className="vf tr" aria-hidden="true" />
          <span className="vf bl" aria-hidden="true" />
          <span className="vf br" aria-hidden="true" />
          <div className="hero-start">
            <div className="monitor-bar">
              <p className="rec-line">
                <span className="rec-dot" aria-hidden="true" />
                <span className="rec-label">REC</span>
                <span className="rec-split" aria-hidden="true" />
                <span>轉播攝影師 → AI 新手引路人</span>
              </p>
              <p className="ch-label">CH 01–02 · NON-ENGINEER GUIDE</p>
            </div>
            <h1>
              從零開始用 AI，
              <br />
              不要成為那個<span className="hl">被取代的人</span>
            </h1>
            <div className="blue-note">
              <img src="/blue-avatar.jpg" alt="Blue 創作者頭像" width={64} height={64} />
              <div>
                <p>我是 Blue，一個轉播攝影師，今年四月才開始碰 AI 的程式小白。</p>
                <p>我不是工程師，所以你最先卡關的問題我都懂——照步驟跟著做，一起踏進 AI 的世界。</p>
              </div>
            </div>
            <StartPath first compact />
            <div className="guide-cards" id="guides">
              {flagships.map((guide, index) => (
                <GuideCard guide={guide} index={index + 1} compact key={guide.slug} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="search-strip">
        <div className="wrap search-strip-inner">
          <SearchBox tone="forest" placeholder="搜尋用法或工具" />
        </div>
      </div>

      <div className="wrap">
        <NewsletterForm
          source="home"
          variant="home"
          heading="每週 1 封 Blue 精選 AI 用法"
          body="寫給非工程師的白話整理，不推銷、隨時可以退訂"
          buttonLabel="免費訂閱"
          placeholder="你的 Email"
          note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
        />

        <section className="section" id="library">
          <div className="section-head">
            <h2>用法庫</h2>
          </div>
          <CaseLevelBrowser items={latest} initial="L1" compact />
        </section>

        <section className="section">
          <h2>依分類找用法</h2>
          <div className="cats">
            {categoryCounts().map((category) => (
              <Link className={`cat-tile ${category.slug}`} href={`/category/${category.slug}`} key={category.slug}>
                <span className="cat-ico">
                  <CategoryIcon slug={category.slug} />
                </span>
                <h3>{category.name}</h3>
                <span className="count">{category.count} 篇</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>常見問題做法</h2>
            <Link className="more" href="/how-to">
              全部做法
            </Link>
          </div>
          <div className="howto howto-home">
            {howtos.slice(0, 4).map((item) => (
              <Link href={`/how-to/${item.slug}`} key={item.slug}>
                <h3>{item.question}</h3>
                <span className="howto-go" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>AI 工具目錄</h2>
            <Link className="more" href="/tools">
              看全部工具
            </Link>
          </div>
          <div className="tools home-tools">
            {tools.map((tool) => {
              const mark = toolMark(tool.slug, tool.name);
              return (
                <Link className="tool" href={`/tools/${tool.slug}`} key={tool.slug}>
                  <span className={`mono${isWideMark(mark) ? " wide" : ""}`} aria-hidden="true">
                    {mark}
                  </span>
                  <h3>{tool.name}</h3>
                </Link>
              );
            })}
          </div>
        </section>

        <SponsorSlot place="首頁中段" />
      </div>
    </>
  );
}

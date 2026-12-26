import Link from "next/link";
import { CaseCard } from "@/components/CaseCard";
import { GuideCard } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { LevelBadge } from "@/components/LevelBadge";
import { NewsletterForm } from "@/components/NewsletterForm";
import { StartPath } from "@/components/StartPath";
import { StarterPackCard } from "@/components/StarterPackCard";
import { getCase, getGuide, startPath } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: startPath.title,
  description: startPath.subtitle,
  path: "/start",
});

export default function StartPage() {
  const guideStep = startPath.steps.find((step) => step.step === 1);
  const caseStep = startPath.steps.find((step) => step.step === 3);
  const flagships = (guideStep?.links ?? [])
    .map((link) => getGuide(link.href.replace("/guides/", "")))
    .filter((entry) => entry !== undefined);
  const recommended = (caseStep?.links ?? [])
    .map((link) => {
      const item = link.caseId ? getCase(link.caseId) : undefined;
      return item ? { item, pitch: link.pitch ?? item.summary } : undefined;
    })
    .filter((entry) => entry !== undefined);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "如何開始", path: "/start" },
        ])}
      />
      <div className="hero-band">
        <div className="wrap hero-start">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 如何開始
          </p>
          <p className="kicker">如何開始 · 新手入門路徑</p>
          <h1>
            第一次用 AI？從<span className="hl">這裡開始</span>
          </h1>
          <p className="lede">不用懂程式，照這三步 15 分鐘上手。</p>
          <div className="blue-note">
            <img src="/blue-avatar.jpg" alt="Blue 創作者頭像" width={64} height={64} />
            <div>
              <p>我是 Blue，一個轉播攝影師，今年四月才開始碰 AI 的程式小白。</p>
              <p>我不是工程師，所以你最先卡關的問題我都懂——照步驟跟著做，一起踏進 AI 的世界。</p>
            </div>
          </div>
          <StartPath first />
          <StarterPackCard placement="start" />
          <div className="guide-cards">
            {flagships.map((guide, index) => (
              <GuideCard guide={guide} index={index + 1} key={guide.slug} />
            ))}
          </div>
        </div>
      </div>
      <div className="wrap page">
        <section className="section">
          <div className="section-head">
            <h2>訂閱每週精選</h2>
          </div>
          <NewsletterForm
            source="start"
            variant="home"
            heading="每週新手 AI 精選電子報"
            body="每週 1 封白話整理，不推銷、不洗版。"
            note="送出後請到信箱按確認。之後每週一封，隨時可以退訂。"
          />
        </section>

        <section className="section">
          <div className="section-head">
            <h2>試第一個 L1 用法</h2>
          </div>
          <div className="cases">
            {recommended.map(({ item }) => (
              <CaseCard item={item} key={item.id} />
            ))}
          </div>
        </section>

        <p className="note">
          <LevelBadge level="L1" /> {startPath.subtitle}
        </p>
      </div>
    </>
  );
}

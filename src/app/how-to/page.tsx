import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { LevelBadge } from "@/components/LevelBadge";
import { howtos } from "@/lib/content";
import { breadcrumbJsonLd, collectionJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "AI 做法問答",
  description: "用問題整理常見 AI 做法，例如如何整理會議紀錄、如何用 NotebookLM 做筆記。",
  path: "/how-to",
});

export default function HowToIndexPage() {
  return (
    <>
      <JsonLd data={collectionJsonLd({ name: "AI 做法問答", description: "Blue的AI用法集的問題式做法頁。", path: "/how-to" })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "做法", path: "/how-to" },
        ])}
      />
      <div className="page-hero">
        <div className="wrap">
          <p className="breadcrumbs">
            <Link href="/">首頁</Link> / 做法
          </p>
          <h1>常見做法</h1>
          <p className="lede">用問題當入口，對應到本站已整理的真實案例。</p>
        </div>
      </div>
      <div className="wrap page">
        <div className="howto single">
          {howtos.map((item) => (
            <Link href={`/how-to/${item.slug}`} key={item.slug}>
              <h2>{item.question}</h2>
              <p>
                <LevelBadge level={item.level} /> {item.summary}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

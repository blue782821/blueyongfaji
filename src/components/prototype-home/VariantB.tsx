import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SearchBox } from "@/components/SearchBox";
import { StartPath } from "@/components/StartPath";
import { casesInCategory, categoryCounts } from "@/lib/content";
import { BlueNote, flagships, GUIDE_COPY, Headline, HiddenSponsor, HowtoLinks, Rows, ToolLinks } from "./parts";

const WISH: Record<string, string> = {
  productivity: "把工作做快一點",
  life: "搞定生活雜事",
  learning: "讀書和查資料",
  creative: "寫東西、做內容",
  automation: "把重複的事自動化",
  coding: "用 AI 寫程式",
};

// B 我想解決一件事：左邊選情境，右邊馬上列出用法（radio + CSS）。
export function VariantB() {
  const groups = Object.keys(WISH).map((slug) => categoryCounts().find((category) => category.slug === slug)!);
  return (
    <div className="pb">
      <section className="wrap pb-top">
        <Headline />
        <SearchBox tone="forest" placeholder="搜尋用法或工具" />
      </section>

      <section className="pb-pick" data-anchor="library">
        <div className="wrap pb-grid">
          <fieldset>
            <legend>我想</legend>
            {groups.map((group, index) => (
              <label key={group.slug}>
                <input type="radio" name="pb-wish" id={`pb-${group.slug}`} defaultChecked={index === 0} />
                <span>{WISH[group.slug]}</span>
              </label>
            ))}
          </fieldset>
          <div className="pb-results">
            {groups.map((group) => {
              const items = [...casesInCategory(group.name)].sort((a, b) => a.level.localeCompare(b.level));
              return (
                <div data-cat={group.slug} key={group.slug}>
                  <div className="p-headrow">
                    <h2>{group.name}</h2>
                    <Link className="p-all" href={`/category/${group.slug}`}>
                      {group.count} 篇
                    </Link>
                  </div>
                  <p className="p-dim">{group.blurb}從 L1 入門開始最簡單。</p>
                  <Rows items={items} first={7} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="wrap p-sec pb-unsure" data-anchor="guides">
        <div>
          <h2>還不知道要選什麼？</h2>
          <BlueNote />
          <StartPath first compact />
        </div>
        <ul className="pb-guides">
          {flagships.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`}>
                <em>{guide.readingTimeMinutes} 分鐘</em>
                <strong>{GUIDE_COPY[guide.slug].title}</strong>
                <span>{GUIDE_COPY[guide.slug].blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap p-sec pb-ask">
        <div>
          <h2>常見問題做法</h2>
          <HowtoLinks />
        </div>
        <div>
          <h2>AI 工具目錄</h2>
          <ToolLinks />
        </div>
      </section>

      <div className="p-news" data-anchor="newsletter">
        <div className="wrap">
          <NewsletterForm source="home" variant="home" heading="每週 1 封 Blue 精選 AI 用法" body="寫給非工程師的白話整理，不推銷、隨時可以退訂" buttonLabel="免費訂閱" placeholder="你的 Email" />
        </div>
      </div>
      <HiddenSponsor />
    </div>
  );
}

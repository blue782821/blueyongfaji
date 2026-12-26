import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SearchBox } from "@/components/SearchBox";
import { StartPath } from "@/components/StartPath";
import { casesByLevel } from "./levels";
import { BlueNote, CategoryLinks, flagships, GUIDE_COPY, Headline, HiddenSponsor, HowtoLinks, picks, Rows, ToolLinks } from "./parts";

// A 導播台：第一個畫面就是節目，一次主推一篇；節目表切換大畫面（radio + CSS，不用 JS）。
export function VariantA() {
  return (
    <div className="pa">
      <section className="pa-live">
        <div className="wrap pa-grid">
          <div className="pa-head">
            <p className="p-rec">
              <span className="p-lamp" aria-hidden="true" />
              REC<span>轉播攝影師 → AI 新手引路人</span>
            </p>
            <Headline />
          </div>
          <div className="pa-desk">
            <div className="pa-monitor">
              {picks.map(({ item, pitch }, index) => (
                <article className="pa-shot" data-i={index} key={item.id}>
                  <p className="pa-bar">
                    <span className="pa-onair">現在播出</span>
                    <span>{item.level}</span>
                    <span>{item.tools[0]}</span>
                  </p>
                  <h2>{item.title}</h2>
                  <p className="pa-pitch">{pitch}</p>
                  <blockquote className="pa-prompt" data-prompt>
                    {item.promptExample}
                  </blockquote>
                  <p className="pa-act">
                    <button className="p-btn" type="button" data-copy>
                      複製提示詞
                    </button>
                    <Link className="p-ghost" href={`/cases/${item.id}`}>
                      看完整步驟
                    </Link>
                  </p>
                </article>
              ))}
            </div>
            <fieldset className="pa-rundown">
              <legend>節目表：換一篇看看</legend>
              {picks.map(({ item, short }, index) => (
                <label key={item.id}>
                  <input type="radio" name="pa-pick" id={`pa-${index}`} defaultChecked={index === 0} />
                  <span className="pa-dot" aria-hidden="true" />
                  <span className="pa-name">{short}</span>
                  <span className="pa-cat">{item.category}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <BlueNote />
        </div>
      </section>

      <section className="wrap p-sec pa-first" data-anchor="guides">
        <div>
          <h2>第一次來，照這個順序</h2>
          <StartPath first compact />
        </div>
        <ul className="pa-guides">
          {flagships.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`}>
                <strong>{GUIDE_COPY[guide.slug].title}</strong>
                <span>{GUIDE_COPY[guide.slug].blurb}</span>
                <em>{guide.readingTimeMinutes} 分鐘</em>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap p-sec pa-lib" data-anchor="library">
        <div className="p-headrow">
          <h2>用法庫</h2>
          <SearchBox tone="forest" placeholder="搜尋用法或工具" />
        </div>
        <div className="p-tabs" role="radiogroup" aria-label="依程度瀏覽">
          {casesByLevel.map((group, index) => (
            <label key={group.level}>
              <input type="radio" name="pa-level" id={`pa-${group.level}`} defaultChecked={index === 0} />
              {group.label} ({group.items.length})
            </label>
          ))}
        </div>
        {casesByLevel.map((group) => (
          <div className="pa-level" data-level={group.level} key={group.level}>
            <p className="p-dim">{group.blurb}</p>
            <Rows items={group.items} first={8} />
          </div>
        ))}
      </section>

      <div className="p-news" data-anchor="newsletter">
        <div className="wrap">
          <NewsletterForm source="home" variant="home" heading="每週 1 封 Blue 精選 AI 用法" body="寫給非工程師的白話整理，不推銷、隨時可以退訂" buttonLabel="免費訂閱" placeholder="你的 Email" />
        </div>
      </div>

      <section className="wrap p-sec p-index">
        <div>
          <h2>依分類找用法</h2>
          <CategoryLinks />
        </div>
        <div>
          <h2>常見問題做法</h2>
          <HowtoLinks />
        </div>
        <div>
          <h2>AI 工具目錄</h2>
          <ToolLinks />
        </div>
      </section>
      <HiddenSponsor />
    </div>
  );
}

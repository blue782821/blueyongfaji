import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SearchBox } from "@/components/SearchBox";
import { casesByLevel } from "./levels";
import { BlueNote, CategoryLinks, flagships, GUIDE_COPY, Headline, HiddenSponsor, HowtoLinks, picks, Rows, ToolLinks } from "./parts";

const STOPS = [
  { id: "read", name: "讀兩篇入門", note: "" },
  { id: "try", name: "試第一篇", note: "從會議紀錄變待辦開始" },
  { id: "l1", name: "L1 入門", note: "" },
  { id: "l2", name: "L2 進階", note: "" },
  { id: "l3", name: "L3 老手", note: "" },
];

// C 一條路走到底：整頁是一條線，五站，越往下底色越深。
export function VariantC() {
  const [l1, l2, l3] = casesByLevel;
  const notes: Record<string, string> = {
    read: `${flagships.reduce((sum, guide) => sum + guide.readingTimeMinutes, 0)} 分鐘`,
    l1: `${l1.items.length} 篇`,
    l2: `${l2.items.length} 篇`,
    l3: `${l3.items.length} 篇`,
  };
  return (
    <div className="pc">
      <section className="pc-top">
        <div className="wrap">
          <div className="pc-intro">
            <Headline />
            <BlueNote />
          </div>
          <ol className="pc-map">
            {STOPS.map((stop) => (
              <li key={stop.id}>
                <a href={`#pc-${stop.id}`}>
                  <strong>{stop.name}</strong>
                  <span>{notes[stop.id] ?? stop.note}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pc-stop" id="pc-read" data-anchor="guides">
        <div className="wrap">
          <h2>讀兩篇入門</h2>
          <ul className="pc-guides">
            {flagships.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`}>
                  <strong>{GUIDE_COPY[guide.slug].title}</strong>
                  <span>
                    {GUIDE_COPY[guide.slug].blurb}，{guide.readingTimeMinutes} 分鐘
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pc-stop" id="pc-try">
        <div className="wrap">
          <h2>試第一篇</h2>
          <p className="p-dim">這三個都只要貼上文字或上傳檔案就能完成。</p>
          <ol className="pc-picks">
            {picks.map(({ item, pitch, short }) => (
              <li key={item.id}>
                <h3>{short}</h3>
                <p>{pitch}</p>
                <Link className="p-btn" href={`/cases/${item.id}`}>
                  照著做
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pc-stop" id="pc-l1" data-anchor="library">
        <div className="wrap">
          <div className="p-headrow">
            <h2>{l1.label}</h2>
            <SearchBox tone="forest" placeholder="搜尋用法或工具" />
          </div>
          <p className="p-dim">{l1.blurb}</p>
          <Rows items={l1.items} first={6} />
          <div className="pc-news" data-anchor="newsletter">
            <NewsletterForm source="home" variant="home" heading="每週 1 封 Blue 精選 AI 用法" body="寫給非工程師的白話整理，不推銷、隨時可以退訂" buttonLabel="免費訂閱" placeholder="你的 Email" />
          </div>
        </div>
      </section>

      <section className="pc-stop pc-l2" id="pc-l2">
        <div className="wrap">
          <h2>{l2.label}</h2>
          <p className="p-dim">{l2.blurb}</p>
          <Rows items={l2.items} first={4} />
        </div>
      </section>

      <section className="pc-stop pc-l3" id="pc-l3">
        <div className="wrap">
          <h2>{l3.label}</h2>
          <p className="p-dim">{l3.blurb}</p>
          <Rows items={l3.items} first={4} />
        </div>
      </section>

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

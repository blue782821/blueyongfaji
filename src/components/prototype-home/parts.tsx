import Link from "next/link";
import { LevelBadge } from "@/components/LevelBadge";
import { SponsorSlot } from "@/components/SponsorSlot";
import { cases, categoryCounts, guides, howtos, tools, type UseCase } from "@/lib/content";
import startPath from "../../../data/start-path.json";

// PROTOTYPE：三個版本共用的「資料」和小零件。版面各自寫，不共用。
const SHORT: Record<string, string> = {
  "meeting-notes-to-action-items-prompt": "會議紀錄變待辦清單",
  "chatgpt-household-meal-planning": "排好一週家庭晚餐",
  "perplexity-deep-research-everyday-workflow": "用 Perplexity 查資料",
};

// 主推三篇：沿用 /start 頁已經選好的三篇和介紹文字。
export const picks = (startPath.steps[2].links ?? []).map((link) => {
  const item = cases.find((entry) => entry.id === (link as { caseId: string }).caseId)!;
  return { item, pitch: (link as { pitch: string }).pitch, short: SHORT[item.id] };
});

export const flagships = [...guides].sort((a, b) => a.order - b.order);

export const GUIDE_COPY: Record<string, { title: string; blurb: string }> = {
  "why-use-ai": { title: "為什麼要用 AI？未來生活會怎麼變", blurb: "先懂為什麼，再試第一次" },
  "choose-first-ai": { title: "Claude、ChatGPT、Gemini 怎麼選？", blurb: "比較三個，挑一個開始" },
};

export function Headline({ children }: { children?: React.ReactNode }) {
  return (
    <h1>
      從零開始用 AI，
      <br />
      不要成為那個<span className="nowrap">被取代的人</span>
      {children}
    </h1>
  );
}

export function BlueNote() {
  return (
    <div className="p-blue">
      <img src="/blue-avatar.jpg" alt="Blue 創作者頭像" width={56} height={56} />
      <div>
        <p>我是 Blue，一個轉播攝影師，今年四月才開始碰 AI 的程式小白。</p>
        <p>我不是工程師，所以你最先卡關的問題我都懂——照步驟跟著做，一起踏進 AI 的世界。</p>
      </div>
    </div>
  );
}

export function Row({ item }: { item: UseCase }) {
  return (
    <li>
      <Link className="p-row" href={`/cases/${item.id}`}>
        <LevelBadge level={item.level} compact />
        <span className="p-row-t">{item.title}</span>
        <span className="p-row-m">{item.category}</span>
        <span className="p-row-m">{item.tools.join("、")}</span>
      </Link>
    </li>
  );
}

// 先列前幾篇，其他用瀏覽器內建的展開（不用 JS，文字仍在頁面裡，搜尋引擎讀得到）。
export function Rows({ items, first = 6 }: { items: UseCase[]; first?: number }) {
  const rest = items.slice(first);
  return (
    <>
      <ul className="p-rows">
        {items.slice(0, first).map((item) => (
          <Row item={item} key={item.id} />
        ))}
      </ul>
      {rest.length > 0 ? (
        <details className="p-more">
          <summary>再看 {rest.length} 篇</summary>
          <ul className="p-rows">
            {rest.map((item) => (
              <Row item={item} key={item.id} />
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}

export function CategoryLinks() {
  return (
    <ul className="p-links">
      {categoryCounts().map((category) => (
        <li key={category.slug}>
          <Link href={`/category/${category.slug}`}>
            {category.name}
            <span>{category.count} 篇</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HowtoLinks() {
  return (
    <ul className="p-links">
      {howtos.slice(0, 4).map((item) => (
        <li key={item.slug}>
          <Link href={`/how-to/${item.slug}`}>{item.question}</Link>
        </li>
      ))}
      <li>
        <Link className="p-all" href="/how-to">
          全部做法
        </Link>
      </li>
    </ul>
  );
}

export function ToolLinks() {
  return (
    <ul className="p-tools">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link href={`/tools/${tool.slug}`}>{tool.name}</Link>
        </li>
      ))}
      <li>
        <Link className="p-all" href="/tools">
          看全部工具
        </Link>
      </li>
    </ul>
  );
}

// 沒有贊助商時不顯示；位置先留著。
export function HiddenSponsor() {
  return (
    <div hidden>
      <SponsorSlot place="首頁中段" />
    </div>
  );
}

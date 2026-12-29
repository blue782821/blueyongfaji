"use client";

import { useMemo, useState } from "react";
import { CaseCard, type CaseCardItem } from "@/components/CaseCard";
import { type ContentLevel } from "@/lib/content";

export type LevelChoice = "all" | ContentLevel;

const FILTERS: { id: LevelChoice; label: string; short: string }[] = [
  { id: "L1", label: "L1 入門", short: "打開網頁就能用，不用寫程式。" },
  { id: "L2", label: "L2 進階", short: "開始用 AI 寫程式或做流程。" },
  { id: "L3", label: "L3 老手", short: "讓多個 AI 分工一起做事。" },
  { id: "all", label: "全部", short: "從 L1 入門開始最簡單。" },
];

export function CaseLevelBrowser({
  items,
  initial = "L1",
  compact = false,
  value,
  onChange,
}: {
  items: CaseCardItem[];
  initial?: LevelChoice;
  compact?: boolean;
  /** 要由外層決定目前等級時才傳（首頁的工作證會切換它）。 */
  value?: LevelChoice;
  onChange?: (next: LevelChoice) => void;
}) {
  const [own, setOwn] = useState<LevelChoice>(initial);
  const filter = value ?? own;
  const setFilter = onChange ?? setOwn;
  const counts = useMemo(() => {
    const next = { all: items.length, L1: 0, L2: 0, L3: 0 };
    for (const item of items) next[item.level] += 1;
    return next;
  }, [items]);
  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.level === filter)),
    [filter, items],
  );
  const blurb = FILTERS.find((item) => item.id === filter)?.short ?? FILTERS[3].short;

  return (
    <div>
      <div className="level-filter" role="group" aria-label="依程度瀏覽">
        {FILTERS.map((item) => (
          <button
            type="button"
            className={`level-btn ${item.id === "all" ? "" : item.id.toLowerCase()}`}
            key={item.id}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label} ({counts[item.id]})
          </button>
        ))}
      </div>
      <p className="level-blurb">{blurb}</p>
      {visible.length === 0 ? (
        <p>這個程度目前沒有案例。</p>
      ) : (
        <div className={`cases${compact ? " library-cases" : ""}`}>
          {visible.map((item) => (
            <CaseCard item={item} compact={compact} key={item.id} />
          ))}
        </div>
      )}
    </div>
  );
}

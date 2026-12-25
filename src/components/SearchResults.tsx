"use client";

import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { matchesQuery } from "@/lib/search";

export type SearchEntry = { id: string; haystack: string; card: React.ReactNode };

// 依網址上的 ?q= 篩出符合的案例卡。卡片在建置時就畫好，這裡只決定顯示哪些。
export function SearchResults({ entries }: { entries: SearchEntry[] }) {
  const query = (useSearchParams().get("q") ?? "").trim();
  if (!query) return <SearchPrompt />;
  const results = entries.filter((entry) => matchesQuery(entry.haystack, query));
  return (
    <>
      <p className="lede">
        「{query}」找到 {results.length} 篇案例
      </p>
      <div className="cases">
        {results.map((entry) => (
          <Fragment key={entry.id}>{entry.card}</Fragment>
        ))}
      </div>
    </>
  );
}

// 搜尋頁的輸入框：內容跟著網址上的 ?q= 走（重新整理、上一頁、下一頁都一致）。
export function SearchBoxForUrl() {
  const query = useSearchParams().get("q") ?? "";
  return <SearchBox initial={query} key={query} />;
}

export function SearchPrompt() {
  return <p className="lede">輸入案例標題、工具名稱或分類來搜尋。</p>;
}

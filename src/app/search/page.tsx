import { Suspense } from "react";
import { CaseCard } from "@/components/CaseCard";
import { SearchBox } from "@/components/SearchBox";
import { SearchBoxForUrl, SearchPrompt, SearchResults } from "@/components/SearchResults";
import { latestCases } from "@/lib/content";
import { caseHaystack } from "@/lib/search";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "搜尋 AI 用法",
  description: "搜尋Blue的AI用法集裡的案例、工具、分類與標籤。",
  path: "/search",
});

export default function SearchPage() {
  const entries = latestCases().map((item) => ({
    id: item.id,
    haystack: caseHaystack(item),
    card: <CaseCard item={item} />,
  }));
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>搜尋</h1>
          <Suspense fallback={<SearchBox />}>
            <SearchBoxForUrl />
          </Suspense>
        </div>
      </div>
      <div className="wrap page">
        <Suspense fallback={<SearchPrompt />}>
          <SearchResults entries={entries} />
        </Suspense>
      </div>
    </>
  );
}

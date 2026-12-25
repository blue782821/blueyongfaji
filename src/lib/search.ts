// 站內搜尋的比對規則。搜尋在讀者的瀏覽器裡做，不需要伺服器運算。

type Searchable = {
  title: string;
  summary: string;
  problem: string;
  category: string;
  tools: string[];
  tags: string[];
};

// 一篇案例裡會被搜尋到的文字。
export function caseHaystack(item: Searchable): string {
  return [item.title, item.summary, item.problem, item.category, ...item.tools, ...item.tags].join(" ").toLowerCase();
}

export function matchesQuery(haystack: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return needle !== "" && haystack.includes(needle);
}

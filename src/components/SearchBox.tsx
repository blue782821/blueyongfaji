"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function SearchBox({
  initial = "",
  tone = "coral",
  placeholder = "搜尋案例、工具或分類",
}: {
  initial?: string;
  tone?: "coral" | "forest";
  placeholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = query.trim();
    router.push(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  }

  return (
    <form className="search" onSubmit={onSubmit} role="search">
      <input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="搜尋案例"
      />
      <button className={tone === "forest" ? "btn dark" : "btn"} type="submit">
        搜尋
      </button>
    </form>
  );
}

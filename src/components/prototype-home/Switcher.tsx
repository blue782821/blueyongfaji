"use client";

import { useEffect, useState } from "react";

const NAMES = { A: "導播台", B: "我想解決一件事", C: "一條路走到底" } as const;
type Key = keyof typeof NAMES;
const KEYS = Object.keys(NAMES) as Key[];

// PROTOTYPE：切換列。正式建置不會出現（page.tsx 用 NODE_ENV 擋掉）。
export function Switcher() {
  const [now, setNow] = useState<Key>("A");
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("variant") as Key;
    if (KEYS.includes(asked)) setNow(asked);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.variant = now;
  }, [now]);
  function go(step: number) {
    const next = KEYS[(KEYS.indexOf(now) + step + KEYS.length) % KEYS.length];
    window.history.replaceState(null, "", `?variant=${next}`);
    setNow(next);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest("input, textarea, [contenteditable]")) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const onCopy = async (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
      const text = button?.closest("article")?.querySelector("[data-prompt]")?.textContent;
      if (!button || !text) return;
      await navigator.clipboard.writeText(text);
      button.textContent = "已複製";
      setTimeout(() => (button.textContent = "複製提示詞"), 1600);
    };
    document.addEventListener("click", onCopy);
    return () => document.removeEventListener("click", onCopy);
  }, []);
  return (
    <div className="p-switch" role="group" aria-label="切換首頁版本">
      <button type="button" onClick={() => go(-1)} aria-label="上一個版本">←</button>
      <span aria-live="polite">{now}（{NAMES[now]}）</span>
      <button type="button" onClick={() => go(1)} aria-label="下一個版本">→</button>
    </div>
  );
}

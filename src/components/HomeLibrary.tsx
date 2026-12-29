"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseCardItem } from "@/components/CaseCard";
import { CaseLevelBrowser, type LevelChoice } from "@/components/CaseLevelBrowser";
import { SearchBox } from "@/components/SearchBox";
import type { ContentLevel } from "@/lib/content";
import { dropPasses } from "@/lib/drop-passes";

const PASSES: { level: ContentLevel; name: string; note: string }[] = [
  { level: "L1", name: "入門", note: "打開網頁就能用，不用寫程式。" },
  { level: "L2", name: "進階", note: "開始用 AI 寫程式或做流程。" },
  { level: "L3", name: "老手", note: "讓多個 AI 分工一起做事。" },
];

// 三張工作證和下面的用法庫共用同一個等級：點工作證會捲到用法庫，並切到那一級。
export function HomeLibrary({ items }: { items: CaseCardItem[] }) {
  const [filter, setFilter] = useState<LevelChoice>("L1");
  const passes = useRef<HTMLDivElement>(null);
  useEffect(() => dropPasses([...(passes.current?.querySelectorAll<HTMLElement>(".hc-pass") ?? [])]), []);
  return (
    <>
      <section className="hc-road" aria-labelledby="hc-road-title">
        <div className="hc-wrap">
          <div className="hc-head">
            <h2 id="hc-road-title">
              換一張證，
              <br />
              就能走到更裡面
            </h2>
            <p>每篇用法都標了等級。從 L1 開始，熟了再往上換。</p>
          </div>
          <div className="hc-passes" ref={passes}>
            <svg className="hc-cable" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 96C200 120 220 40 420 58S760 60 1000 8" />
            </svg>
            {PASSES.map((pass) => (
              <a className="hc-pass" href="#library" key={pass.level} onClick={() => setFilter(pass.level)}>
                <i aria-hidden="true" />
                <img src={`/home/pass-${pass.level.toLowerCase()}.svg`} alt="" width={220} height={210} loading="lazy" />
                <b>{pass.level}</b>
                <strong>{pass.name}</strong>
                <span>{pass.note}</span>
                <em>{items.filter((item) => item.level === pass.level).length} 篇</em>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="hc-library" id="library" aria-labelledby="hc-library-title">
        <div className="hc-wrap">
          <div className="hc-head">
            <h2 id="hc-library-title">用法庫</h2>
            <SearchBox tone="forest" placeholder="搜尋用法或工具" />
          </div>
          <CaseLevelBrowser items={items} compact value={filter} onChange={setFilter} />
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { LevelBadge } from "@/components/LevelBadge";
import type { Guide } from "@/lib/content";

const HOME_COPY: Record<string, { title: string; blurb: string }> = {
  "why-use-ai": { title: "為什麼要用 AI？未來生活會怎麼變", blurb: "先懂為什麼，再試第一次" },
  "choose-first-ai": { title: "Claude、ChatGPT、Gemini 怎麼選？", blurb: "比較三個，挑一個開始" },
};

export function GuideCard({
  guide,
  index,
  compact = false,
}: {
  guide: Guide;
  index: number;
  compact?: boolean;
}) {
  const num = String(index).padStart(2, "0");
  const home = HOME_COPY[guide.slug];
  if (compact && home) {
    return (
      <Link className="guide-card compact" href={`/guides/${guide.slug}`}>
        <span className="guide-num" aria-hidden="true">
          {num}
        </span>
        <span className="guide-ch">
          CH {num} · {guide.readingTimeMinutes} MIN
        </span>
        <span className="guide-card-body">
          <strong>
            {guide.slug === "choose-first-ai" ? (
              <>
                Claude、ChatGPT、Gemini <span className="nowrap">怎麼選？</span>
              </>
            ) : (
              home.title
            )}
          </strong>
          <span className="guide-blurb">{home.blurb}</span>
          <span className="guide-time">
            {guide.readingTimeMinutes} 分鐘 <span aria-hidden="true">→</span>
          </span>
        </span>
      </Link>
    );
  }
  return (
    <Link className="guide-card" href={`/guides/${guide.slug}`}>
      <span className="guide-num" aria-hidden="true">
        {num}
      </span>
      <span className="guide-card-body">
        <span className="meta">
          <LevelBadge level={guide.level} />
          <span className="must-read">必讀</span>
          <span>約 {guide.readingTimeMinutes} 分鐘</span>
        </span>
        <strong>{guide.title}</strong>
        <span className="desc">{guide.summary}</span>
        <span className="more">開始閱讀</span>
      </span>
    </Link>
  );
}

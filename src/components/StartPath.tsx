import Link from "next/link";

const FULL_STEPS = [
  { n: 1, title: "讀兩篇入門文", href: "/guides/why-use-ai" },
  { n: 2, title: "訂閱每週精選", href: "/newsletter" },
  { n: 3, title: "試第一個 L1 用法", href: "/cases/meeting-notes-to-action-items-prompt" },
];

const COMPACT_STEPS = [
  { n: 1, title: "讀兩篇入門", href: "#guides" },
  { n: 2, title: "挑 L1 試做", href: "#library" },
  { n: 3, title: "訂每週精選", href: "#newsletter" },
];

export function StartPath({ first = false, compact = false }: { first?: boolean; compact?: boolean }) {
  const steps = compact ? COMPACT_STEPS : FULL_STEPS;
  return (
    <ol className={`start-path${first ? " first" : ""}${compact ? " compact" : ""}`}>
      {steps.map((step, index) => (
        <li key={step.n}>
          {index > 0 ? <span className="start-arrow" aria-hidden="true">→</span> : null}
          <Link href={step.href}>
            <span className="start-num">{step.n}</span>
            <span>{step.title}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

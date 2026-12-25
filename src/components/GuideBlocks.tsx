import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { OutboundLink } from "@/components/OutboundLink";
import { PromptCopy } from "@/components/PromptCopy";
import type { GuideBlock } from "@/lib/content";

const HONEST_NOTE = "留下電子郵件即可加入名單，開寄後每週精選 1–2 個新手就能上手的真實 AI 用法。目前只收集名單，尚未寄出任何信件。";

export function GuideBlocks({ blocks, guideSlug }: { blocks: GuideBlock[]; guideSlug: string }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        if (block.type === "paragraph") return <p key={key}>{block.text}</p>;
        if (block.type === "list") {
          return (
            <ul key={key}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "table") {
          const tools = block.columns.slice(1);
          return (
            <div key={key}>
              <div className="guide-table-wrap">
                <table className="guide-table">
                  <thead>
                    <tr>
                      {block.columns.map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join("|")}>
                        {row.map((cell, cellIndex) => (
                          <td key={`${cellIndex}-${cell}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="guide-table-cards">
                {tools.map((tool, toolIndex) => (
                  <article className="guide-tool-card" key={tool}>
                    <h3>{tool}</h3>
                    <dl>
                      {block.rows.map((row) => (
                        <div key={`${tool}-${row[0]}`}>
                          <dt>{row[0]}</dt>
                          <dd>{row[toolIndex + 1]}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          );
        }
        if (block.type === "faq") {
          return (
            <dl className="guide-faq" key={key}>
              {block.items.map((item) => (
                <div key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>{item.answer}</dd>
                </div>
              ))}
            </dl>
          );
        }
        if (block.type === "prompt") {
          return <PromptCopy text={block.text} key={key} />;
        }
        if (block.type === "caseLinks") {
          return (
            <ul className="guide-links" key={key}>
              {block.items.map((item) => (
                <li key={item.caseId}>
                  <Link href={item.href}>{item.text}</Link>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "internalLinks") {
          return (
            <ul className="guide-links" key={key}>
              {block.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.text}</Link>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "sourceLink") {
          return (
            <p key={key}>
              <OutboundLink href={block.href}>
                {block.text}
              </OutboundLink>
            </p>
          );
        }
        if (block.type === "newsletterCta") {
          const end = block.position === "end";
          return (
            <NewsletterForm
              key={key}
              source={`guide:${guideSlug}:${block.position}`}
              variant={end ? "band" : "inline"}
              heading={block.heading}
              body={block.body}
              buttonLabel={block.buttonLabel}
              note={HONEST_NOTE}
            />
          );
        }
        return null;
      })}
    </>
  );
}

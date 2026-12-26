import Link from "next/link";
import { CategoryIcon } from "@/components/Icons";
import { LevelBadge } from "@/components/LevelBadge";
import type { UseCase } from "@/lib/content";
import { toolSlugForName } from "@/lib/content";
import { categoryByName } from "@/lib/site";
import { isWideMark, toolMark, toolStyle } from "@/lib/visual";

/** 卡片會用到的欄位。清單只傳這些，網頁就不用夾帶每篇的步驟和提示詞。 */
export type CaseCardItem = Pick<UseCase, "id" | "title" | "summary" | "category" | "tools" | "level">;

export function CaseCard({ item, compact = false }: { item: CaseCardItem; compact?: boolean }) {
  const category = categoryByName(item.category);
  const slug = category?.slug ?? "";
  if (compact) {
    return (
      <article className={`case-card compact ${slug}`.trim()}>
        <p className="meta">
          <LevelBadge level={item.level} compact />
          {category ? (
            <Link className="cat-quiet" href={`/category/${category.slug}`}>
              <CategoryIcon slug={category.slug} />
              {item.category}
            </Link>
          ) : (
            item.category
          )}
        </p>
        <h3>
          <Link href={`/cases/${item.id}`}>{item.title}</Link>
        </h3>
        <div className="case-foot">
          <div className="chips">
            {item.tools.map((tool) => {
              const toolSlug = toolSlugForName(tool);
              const mark = toolSlug ? toolMark(toolSlug, tool) : tool.slice(0, 1);
              return (
                <span className="chip" key={tool} style={toolStyle(tool)}>
                  <span className={`chip-mark${isWideMark(mark) ? " wide" : ""}`} aria-hidden="true">
                    {mark}
                  </span>
                  {tool}
                </span>
              );
            })}
          </div>
          <span className="case-go" aria-hidden="true">
            →
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className={`case-card ${slug}`.trim()}>
      <p className="meta">
        <LevelBadge level={item.level} />
        {category ? (
          <Link className="cat-pill" href={`/category/${category.slug}`}>
            <CategoryIcon slug={category.slug} />
            {item.category}
          </Link>
        ) : (
          item.category
        )}
      </p>
      <h3>
        <Link href={`/cases/${item.id}`}>{item.title}</Link>
      </h3>
      <p className="desc">{item.summary}</p>
      <div className="chips">
        {item.tools.slice(0, 4).map((tool) => {
          const toolSlug = toolSlugForName(tool);
          const mark = toolSlug ? toolMark(toolSlug, tool) : tool.slice(0, 1);
          return (
            <span className="chip" key={tool} style={toolStyle(tool)}>
              <span className={`chip-mark${isWideMark(mark) ? " wide" : ""}`} aria-hidden="true">
                {mark}
              </span>
              {tool}
            </span>
          );
        })}
      </div>
    </article>
  );
}

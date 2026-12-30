import { Fragment } from "react";
import { titleParts } from "@/lib/news";

/** 標題換行先斷在逗號後面，放不下才斷在詞和詞中間，不會把「收集」拆成兩行（樣式在 news-tape.css）。 */
export function NewsTitle({ children }: { children: string }) {
  return (
    <h3 className="news-title">
      {titleParts(children).map((parts, index) => (
        <span key={index}>
          {parts.map((part, at) => (
            <Fragment key={at}>
              {at > 0 && <wbr />}
              {part}
            </Fragment>
          ))}
        </span>
      ))}
    </h3>
  );
}

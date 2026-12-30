import { Fragment } from "react";

const words = new Intl.Segmenter("zh-TW", { granularity: "word" });

/** 標題換行先斷在逗號後面，放不下才斷在詞和詞中間，不會把「收集」拆成兩行（樣式在 news-tape.css）。 */
export function NewsTitle({ children }: { children: string }) {
  return (
    <h3 className="news-title">
      {children.split(/(?<=，)/).map((phrase) => (
        <span key={phrase}>
          {Array.from(words.segment(phrase), ({ segment, isWordLike, index }) => (
            <Fragment key={index}>
              {isWordLike && index > 0 && <wbr />}
              {segment}
            </Fragment>
          ))}
        </span>
      ))}
    </h3>
  );
}

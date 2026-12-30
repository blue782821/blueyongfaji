// 最新消息的日期規則。純函式，內容檢查（scripts/content-check.mjs）、首頁和 /news 共用。
const DAY = 86_400_000;
const WEEKDAYS = "日一二三四五六";

// 超過這個天數沒更新，首頁的快報就收起來。
export const FRESH_DAYS = 3;

/** 這個時間點在台北是哪一天，YYYY-MM-DD。 */
export function taipeiDate(now: Date): string {
  return new Date(now.getTime() + 8 * 3_600_000).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

/** 首頁快報收起來的時間點：滿 3 天之後的台北半夜 12 點。 */
export function expiresAt(date: string): number {
  return Date.parse(`${date}T00:00:00+08:00`) + (FRESH_DAYS + 1) * DAY;
}

export function isFresh(date: string, now: Date): boolean {
  return now.getTime() < expiresAt(date);
}

/** 2026-12-30 → 12/30 */
export function shortDate(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${month}/${day}`;
}

/** 2026-12-30 → 12/30（三） */
export function newsDateLabel(date: string): string {
  return `${shortDate(date)}（${WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]}）`;
}

const words = new Intl.Segmenter("zh-TW", { granularity: "word" });

/** 標題可以換行的地方：先照逗號分成幾句，每句再分成不能拆開的小段。兩個詞相連才能拆，標點、「GPT-5.2」「$20」「3 月」都不拆。 */
export function titleParts(title: string): string[][] {
  return title.split(/(?<=，)/).map((phrase) => {
    const parts: string[] = [];
    let canBreak = false;
    for (const { segment, isWordLike } of words.segment(phrase)) {
      if (canBreak && isWordLike) parts.push(segment);
      else parts.push((parts.pop() ?? "") + segment);
      canBreak = Boolean(isWordLike) && !/\d$/.test(segment);
    }
    return parts;
  });
}

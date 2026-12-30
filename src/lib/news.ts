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

export function isFresh(date: string, now: Date): boolean {
  return daysBetween(date, taipeiDate(now)) <= FRESH_DAYS;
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

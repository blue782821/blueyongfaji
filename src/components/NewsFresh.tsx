"use client";

import { useLayoutEffect, useState } from "react";
import { isFresh } from "@/lib/news";

// 網站是靜態檔，沒有新內容就不會重新產生，所以過期要在讀者的瀏覽器裡判斷。
// 第一次打開由 NewsHome 裡的小程式先藏起來，這裡負責從站內別頁切換過來的情況。
export function NewsFresh({ date, children }: { date: string; children: React.ReactNode }) {
  const [fresh, setFresh] = useState(true);
  useLayoutEffect(() => setFresh(isFresh(date, new Date())), [date]);
  return fresh ? children : null;
}

"use client";

import { useLayoutEffect, useState } from "react";
import { isFresh } from "@/lib/news";
import { playStrips } from "@/lib/strips";

// 網站是靜態檔，沒有新內容就不會重新產生，所以過期要在讀者的瀏覽器裡判斷。
// 第一次打開由 NewsHome 裡的小程式處理，這裡負責從站內別頁切換過來的情況。
export function NewsFresh({ date, sectionId, children }: { date: string; sectionId: string; children: React.ReactNode }) {
  const [fresh, setFresh] = useState(true);
  useLayoutEffect(() => {
    const section = document.getElementById(sectionId);
    if (!isFresh(date, new Date())) setFresh(false);
    else if (section) playStrips(section);
  }, [date, sectionId]);
  return fresh ? children : null;
}

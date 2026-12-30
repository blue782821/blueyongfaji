"use client";

import { useEffect, useState } from "react";
import { isFresh } from "@/lib/news";

// 網站是靜態檔，沒有新內容就不會重新產生，所以過期要在讀者的瀏覽器裡判斷。
export function NewsFresh({ date, children }: { date: string; children: React.ReactNode }) {
  const [fresh, setFresh] = useState(true);
  useEffect(() => setFresh(isFresh(date, new Date())), [date]);
  return fresh ? children : null;
}

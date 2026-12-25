import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "隱私說明",
  description: "Blue的AI用法集如何保存電子報信箱，以及不使用 cookie、不記錄個人身分的流量統計。",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>隱私說明</h1>
        </div>
      </div>
      <div className="wrap page">
        <div className="article-card">
          <p>Blue的AI用法集只收集營運這個網站需要的最少資料。</p>
          <h2>電子報名單</h2>
          <p>
            你送出的電子郵件會存在本站放在 Cloudflare 的資料庫，並記錄訂閱來源頁和時間。目前不會寄出任何信件，也不會把名單交給付費電子報服務。同一個信箱只會保存一次，表單不會透露某個信箱是否已經訂閱。為了擋機器人大量灌入，送出表單時會把你的 IP 位址轉成一串代碼、計算 10 分鐘內送了幾次；這筆計數不會跟信箱存在一起，過了 10 分鐘就不再使用，並在下一次有人送出表單時刪除。
          </p>
          <h2>流量統計</h2>
          <p>
            本站使用 Cloudflare Web Analytics 了解哪些頁面被閱讀、訪客從哪裡連進來。它不使用 cookie，不記錄個人身分，也不做跨網站追蹤。本站不記錄你複製了哪段提示詞、點了哪個外部連結。
          </p>
          <h2>你的選擇</h2>
          <p>若要從名單中刪除信箱，可透過網站經營者處理。公開頁面不會顯示訂閱者信箱或內部統計。</p>
        </div>
      </div>
    </>
  );
}

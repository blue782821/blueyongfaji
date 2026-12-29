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
          <h2>電子報</h2>
          <p>
            你送出的電子郵件會存在本站放在 Cloudflare 的資料庫，並記錄訂閱來源頁和時間。我們會先寄一封確認信，你按下確認後才會開始收到電子報。寄信由 Resend 這家服務處理，所以你的信箱也會交給它，資料存放在美國。信箱只用來寄電子報，不會賣給或提供給其他人。同一個信箱只會保存一次，表單不會透露某個信箱是否已經訂閱。為了擋機器人大量灌入，送出表單時會把你的 IP 位址轉成一串代碼、計算 10 分鐘內送了幾次；這筆計數不會跟信箱存在一起，過了 10 分鐘就不再使用，並在下一次有人送出表單時刪除。
          </p>
          <h2>流量統計</h2>
          <p>
            本站使用 Cloudflare Web Analytics 了解哪些頁面被閱讀、訪客從哪裡連進來。它不使用 cookie，不記錄個人身分，也不做跨網站追蹤。本站不記錄你複製了哪段提示詞、點了哪個外部連結。
          </p>
          <h2>你的選擇</h2>
          <p>每封電子報和歡迎信都有退訂連結，按了就不會再收到。退訂後信箱仍會留在名單裡，標記為不再寄送；如果要整筆刪除，請直接回覆任何一封信告訴我們。公開頁面不會顯示訂閱者信箱或內部統計。</p>
        </div>
      </div>
    </>
  );
}

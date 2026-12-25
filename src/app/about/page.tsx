import { pageMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "關於Blue的AI用法集",
  description: "Blue的AI用法集是繁體中文的 AI 用法收集站，整理公開來源的真實做法，並保留原作者與連結。",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>關於{SITE_NAME}</h1>
        </div>
      </div>
      <div className="wrap page">
        <div className="article-card">
          <p className="creator-line">
            <img src="/blue-avatar.jpg" alt="Blue 創作者頭像" width={64} height={64} />
            <span>Blue，轉播攝影師，也是這個網站的作者。</span>
          </p>
          <p>
            {SITE_NAME}是一個繁體中文內容站，收集人們公開分享的 AI 用法。我們把案例改寫成問題、步驟和可複製的提示詞，方便直接試做。
          </p>
          <p>
            每篇案例都會標示來源平台、作者，以及原始貼文連結。內容是整理與改寫，不是把原文整篇搬過來。來源裡的時間節省或成果，只在原作者有提到時才寫出，並標明那是個人經驗。
          </p>
          <p>
            網站也提供工具目錄、分類頁和問題式做法頁，方便從「我想做什麼」或「我在用哪個工具」開始找。
          </p>
          <p>
            之後若加入贊助、廣告或聯盟連結，會放在有標示的位置，並在啟用聯盟連結時顯示揭露文字。目前所有工具連結都指向官方網站。
          </p>
        </div>
      </div>
    </>
  );
}

import { NewsletterForm } from "@/components/NewsletterForm";
import { StarterPackCard } from "@/components/StarterPackCard";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "電子報名單",
  description: "免費訂閱Blue的AI用法集電子報，每週收到 1–2 個新手就能上手的真實 AI 用法，隨時可以退訂。",
  path: "/newsletter",
});

export default function NewsletterPage() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>電子報</h1>
          <p className="lede">
            每週一封，精選 1–2 個新手就能上手的真實 AI 用法。送出後請到信箱按確認，確認了才會開始寄。
          </p>
        </div>
      </div>
      <div className="wrap page">
        <NewsletterForm source="newsletter-page" />
        <StarterPackCard placement="newsletter" />
      </div>
    </>
  );
}

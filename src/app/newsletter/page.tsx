import { NewsletterForm } from "@/components/NewsletterForm";
import { StarterPackCard } from "@/components/StarterPackCard";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "電子報名單",
  description: "訂閱Blue的AI用法集電子報名單。目前只保存電子郵件，尚未寄送任何信件。",
  path: "/newsletter",
});

export default function NewsletterPage() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>電子報</h1>
          <p className="lede">
            留下電子郵件即可加入名單，開寄後每週精選 1–2 個新手就能上手的真實 AI 用法。現在只收集名單，尚未寄出任何信件。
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

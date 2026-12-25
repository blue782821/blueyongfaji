import { SponsorSlot } from "@/components/SponsorSlot";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "贊助與廣告位置",
  description: "Blue的AI用法集預留的贊助與廣告位置說明。目前沒有投放內容，也沒有加入廣告或聯盟計畫。",
  path: "/sponsor",
});

export default function SponsorPage() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>贊助與廣告位置</h1>
        </div>
      </div>
      <div className="wrap page">
        <div className="article-card">
          <p>
            Blue的AI用法集之後可能在首頁、案例頁和頁尾放入贊助或廣告。這些位置現在是空的，並且都有清楚標示。本站目前沒有加入任何廣告或聯盟計畫。
          </p>
        </div>
        <SponsorSlot place="贊助說明頁" />
      </div>
    </>
  );
}

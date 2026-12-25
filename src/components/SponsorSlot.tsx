export function SponsorSlot({ place }: { place: string }) {
  return (
    <aside className="slot" aria-label="贊助或廣告位置">
      <div className="slot-label">贊助／廣告位置</div>
      <p>
        {place}
        目前沒有投放內容。之後若加入贊助或廣告，會在這個標示清楚的位置出現。
      </p>
    </aside>
  );
}

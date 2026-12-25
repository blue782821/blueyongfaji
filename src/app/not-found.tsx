import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="page-hero">
        <div className="wrap">
          <h1>找不到這個頁面</h1>
        </div>
      </div>
      <div className="wrap page">
        <p>
          可以回到 <Link href="/">首頁</Link>，或從 <Link href="/new">最新案例</Link> 繼續看。
        </p>
      </div>
    </>
  );
}

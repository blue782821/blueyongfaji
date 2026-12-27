import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SponsorSlot } from "@/components/SponsorSlot";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
// 字型檔跟著套件一起打包，建置時不向 Google 下載。
import "@fontsource-variable/noto-sans-tc";
import "@fontsource-variable/noto-serif-tc";
import "./globals.css";
import "./theme.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME}｜${SITE_TAGLINE}`,
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: siteUrl(),
    types: { "application/rss+xml": `${siteUrl()}/feed.xml` },
  },
};

// 社群平台會照網址記住舊圖，換圖時把 v 加一；要用完整網址，平台才抓得到。
const shareImage = `${siteUrl()}/og.jpg?v=2`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="icon" href="/favicon-b.png?v=2" type="image/png" />
        <link rel="apple-touch-icon" href="/blue-logo-b.png?v=2" />
        <meta property="og:image" content={shareImage} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={shareImage} />
      </head>
      <body>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link className="brand" href="/">
              <span className="brand-mark" aria-hidden="true">
                <span className="brand-b">B</span>
              </span>
              <span>
                <strong>{SITE_NAME}</strong>
              </span>
            </Link>
            <SiteNav />
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <SponsorSlot place="頁尾" />
            <div className="footer-inner">
              <p>{SITE_NAME}</p>
              <div className="footer-links">
                <Link href="/newsletter">訂閱電子報</Link>
                <Link href="/about">關於</Link>
                <Link href="/services">小店拍攝服務</Link>
                <Link href="/privacy">隱私</Link>
                <a href="/feed.xml">RSS</a>
              </div>
            </div>
          </div>
        </footer>
        {/* Cloudflare Web Analytics：不用 cookie、不記錄個人。token 是公開的網站識別碼，不是金鑰。 */}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "6a45ef23c69a4c38906b2dc4fdac8701"}'
        />
      </body>
    </html>
  );
}

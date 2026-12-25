import type { Metadata } from "next";
import { Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SponsorSlot } from "@/components/SponsorSlot";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-sans",
});

const serif = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  display: "swap",
  variable: "--font-serif",
});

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className={`${sans.variable} ${serif.variable}`}>
      <head>
        <link rel="icon" href="/favicon-b.png" type="image/png" />
        <link rel="apple-touch-icon" href="/blue-logo-b.png" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="/og.jpg" />
      </head>
      <body className={sans.className}>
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

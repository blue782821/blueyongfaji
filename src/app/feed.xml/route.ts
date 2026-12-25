import { guides, latestCases } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// 建置時就產生好，不在每次請求時運算。
export const dynamic = "force-static";

export async function GET() {
  const caseItems = latestCases().map((item) => {
    const url = absoluteUrl(`/cases/${item.id}`);
    return `<item>
        <title>${escapeXml(item.title)}</title>
        <link>${escapeXml(url)}</link>
        <guid>${escapeXml(url)}</guid>
        <pubDate>${new Date(item.publishedDate).toUTCString()}</pubDate>
        <description>${escapeXml(item.summary)}</description>
        <source url="${escapeXml(item.sourceUrl)}">${escapeXml(item.sourcePlatform)}</source>
      </item>`;
  });
  const guideItems = guides.map((guide) => {
    const url = absoluteUrl(`/guides/${guide.slug}`);
    return `<item>
        <title>${escapeXml(guide.title)}</title>
        <link>${escapeXml(url)}</link>
        <guid>${escapeXml(url)}</guid>
        <pubDate>${new Date(guide.publishedDate).toUTCString()}</pubDate>
        <description>${escapeXml(guide.summary)}</description>
      </item>`;
  });
  const items = [...guideItems, ...caseItems].join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(absoluteUrl("/"))}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-Hant</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
}

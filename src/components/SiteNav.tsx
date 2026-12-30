"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/start", label: "如何開始", match: (path: string) => path === "/start" || path.startsWith("/guides/") },
  { href: "/news", label: "最新消息", match: (path: string) => path === "/news" },
  { href: "/#library", label: "用法庫", match: (path: string) => path === "/" || path === "/new" || path.startsWith("/cases/") },
  { href: "/tools", label: "工具", match: (path: string) => path === "/tools" || path.startsWith("/tools/") },
  { href: "/how-to", label: "做法", match: (path: string) => path === "/how-to" || path.startsWith("/how-to/") },
  { href: "/newsletter", label: "電子報", match: (path: string) => path === "/newsletter" },
];

export function SiteNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="nav" aria-label="主選單">
      {ITEMS.map((item) => {
        const current = item.match(pathname);
        return (
          <Link key={item.href} href={item.href} className={current ? "current" : undefined} aria-current={current ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

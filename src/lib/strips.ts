// 首頁「AI 快報」的膠帶：捲到哪一條，那一條才拉出來，一次只拉一條。
// 這個函式會整段變成文字放進頁面（NewsHome），在畫面出來之前就執行，所以裡面不能用到外面的東西。
// 不支援或讀者關掉動畫時什麼都不做，膠帶本來就貼好在那裡。
export function playStrips(section: HTMLElement): void {
  const strips = Array.from(section.querySelectorAll<HTMLElement>("[data-strip]"));
  if (strips.some((strip) => strip.dataset.strip) || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let last = 0;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const now = performance.now();
        // 前一條拉到一半才換下一條，但捲很快的人最多等 1.2 秒，不會看到一大片空白
        last = Math.min(Math.max(now, last + 420), now + 1200);
        setTimeout(() => target.setAttribute("data-strip", "go"), last - now);
      }
    },
    // 上緣進到畫面下方 15% 以上就算捲到。不用「露出幾成」來算，不然畫面很矮或放很大時，太高的那一塊永遠算不到
    { rootMargin: "0px 0px -15% 0px" },
  );
  for (const strip of strips) {
    strip.dataset.strip = "wait";
    observer.observe(strip);
  }
}

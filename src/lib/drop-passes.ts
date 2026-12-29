// 工作證第一次捲進畫面時，從上面掉下來晃幾下。每張只演一次。
// 只有還在畫面下方的工作證會先藏起來，所以沒有 JavaScript、或開了減少動態效果時，工作證會直接顯示。
export function dropPasses(passes: HTMLElement[]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const waiting = passes.filter((pass) => pass.getBoundingClientRect().top > innerHeight);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        (entry.target as HTMLElement).dataset.drop = "go";
      }
    },
    { threshold: 0.25 },
  );
  for (const pass of waiting) {
    pass.dataset.drop = "wait";
    observer.observe(pass);
  }
  return () => {
    observer.disconnect();
    for (const pass of waiting) delete pass.dataset.drop;
  };
}

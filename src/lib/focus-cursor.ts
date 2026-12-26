// 首頁的紅色對焦框：跟著滑鼠走，碰到可以點的東西就鎖定它的外框。
// 系統游標照常顯示。只有滑鼠（不含觸控）、而且沒開「減少動態效果」時才啟動。
const TARGETS = [
  ".hc-btn", ".hc-all", ".hc-monitor", ".hc-guide", ".start-path a", ".hc-cover", ".hc-pass", ".level-btn", ".case-card",
  ".hc-news .btn", ".hc-cat", ".hc-howto a", ".hc-tools a",
].join(",");
const FREE_SIZE = 46;
const GAP = 9;

type Box = { x: number; y: number; w: number; h: number };

export function attachFocusCursor(root: HTMLElement, frame: HTMLElement): () => void {
  const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let pointer: { x: number; y: number } | null = null;
  let locked: Element | null = null;
  let now: Box | null = null;
  let raf = 0;
  let last = 0;

  const hide = () => {
    pointer = locked = now = null;
    cancelAnimationFrame(raf);
    raf = 0;
    frame.classList.remove("on", "locked");
  };

  const goal = (at: { x: number; y: number }): Box => {
    if (!locked) return { x: at.x - FREE_SIZE / 2, y: at.y - FREE_SIZE / 2, w: FREE_SIZE, h: FREE_SIZE };
    const r = locked.getBoundingClientRect();
    return { x: r.left - GAP, y: r.top - GAP, w: r.width + GAP * 2, h: r.height + GAP * 2 };
  };

  const step = (time: number) => {
    raf = 0;
    if (!pointer) return;
    const to = goal(pointer);
    const from = now ?? to;
    // 依實際經過的時間算，所以不同更新率的螢幕速度一樣。
    const ratio = 1 - Math.exp(-Math.min(time - last, 50) / (locked ? 55 : 75));
    last = time;
    const move = (a: number, b: number) => (Math.abs(b - a) < 0.3 ? b : a + (b - a) * ratio);
    now = { x: move(from.x, to.x), y: move(from.y, to.y), w: move(from.w, to.w), h: move(from.h, to.h) };
    frame.style.transform = `translate(${now.x}px, ${now.y}px)`;
    frame.style.width = `${now.w}px`;
    frame.style.height = `${now.h}px`;
    // 到位就停，不會一直耗電；工作證這類會動的目標，動完之前由 transitionend、animationend 再補一次。
    if (now.x !== to.x || now.y !== to.y || now.w !== to.w || now.h !== to.h) request();
  };
  const request = () => {
    if (raf) return;
    if (!now) last = performance.now();
    raf = requestAnimationFrame(step);
  };
  const wake = () => {
    if (!raf) last = performance.now();
    request();
  };

  const look = (under: Element | null) => {
    if (!pointer || !under || !root.contains(under) || under.closest("input")) return hide();
    locked = under.closest(TARGETS);
    frame.classList.add("on");
    frame.classList.toggle("locked", locked !== null);
    frame.classList.toggle("on-blue", under.closest(".hc-news") !== null);
    wake();
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !allowed.matches) return hide();
    pointer = { x: event.clientX, y: event.clientY };
    look(event.target instanceof Element ? event.target : null);
  };
  // 捲動時滑鼠沒動，但底下的東西換了，要重新看一次。
  const onScroll = () => {
    if (pointer) look(document.elementFromPoint(pointer.x, pointer.y));
  };
  const onSettled = () => {
    if (locked) wake();
  };
  const onMode = () => {
    root.classList.toggle("hc-aim", allowed.matches);
    if (!allowed.matches) hide();
  };

  onMode();
  allowed.addEventListener("change", onMode);
  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("scroll", onScroll, { passive: true });
  root.addEventListener("transitionend", onSettled);
  root.addEventListener("animationend", onSettled);
  return () => {
    hide();
    root.classList.remove("hc-aim");
    allowed.removeEventListener("change", onMode);
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", hide);
    window.removeEventListener("scroll", onScroll);
    root.removeEventListener("transitionend", onSettled);
    root.removeEventListener("animationend", onSettled);
  };
}

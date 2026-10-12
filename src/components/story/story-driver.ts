import { ATTR_STORY_PENDING } from "@/lib/motion/policy";

/**
 * Story progress driver (blueprint §4.1). Input adapter only: it writes numbers, CSS draws.
 *
 * A segment is any element of the track with `data-seg="<name>"`. Its progress is the fraction of its height that has
 * crossed the reading line: `clamp((scrollY + line − top) / height, 0, 1)`, written as `--sp-<name>` on the stage.
 * The line sits at `data-seg-line` (0 = right under the header, 1 = viewport bottom; default 0.5).
 *
 * - Layout is read only on start, on resize and when the track changes size (fonts, locale): never per frame.
 * - Per frame (one rAF per scroll burst): pure arithmetic for EVERY segment, writes only the values that changed.
 *   Recomputing all segments every frame is what makes a fast scroll, a jump (Home/End, deep link) or a reload in the
 *   middle of the page land on the same state as a slow scroll: the state is a function of the scroll position.
 * - Thresholds flip attributes (inert, dormant) only when a segment crosses them.
 */

export type StoryThreshold = { seg: string; at: number; apply: (past: boolean) => void };

type Segment = { name: string; line: number; top: number; height: number };

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

export function startStoryDriver(options: { track: HTMLElement; stage: HTMLElement; thresholds?: StoryThreshold[] }) {
  const { track, stage, thresholds = [] } = options;
  let segments: Segment[] = [];
  let headerHeight = 0;
  let viewport = 0;
  let frame = 0;
  const written = new Map<string, string>();
  const crossed = new Map<StoryThreshold, boolean>();

  // Layout position, not the painted one: a segment measured mid-reveal (translate) must not keep that offset forever.
  const layoutTop = (el: HTMLElement) => {
    let top = 0;
    for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
    return top;
  };

  const measure = () => {
    viewport = window.innerHeight;
    headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
    segments = [...track.querySelectorAll<HTMLElement>("[data-seg]")].map((el) => {
      const line = Number(el.dataset.segLine ?? 0.5);
      return { name: el.dataset.seg ?? "", line: Number.isFinite(line) ? line : 0.5, top: layoutTop(el), height: Math.max(1, el.offsetHeight) };
    });
  };

  const update = () => {
    frame = 0;
    const scrollY = window.scrollY;
    const progress = new Map<string, number>();
    for (const segment of segments) {
      const line = headerHeight + (viewport - headerHeight) * segment.line;
      const value = clamp01((scrollY + line - segment.top) / segment.height);
      progress.set(segment.name, value);
      const text = value.toFixed(4);
      if (written.get(segment.name) !== text) {
        written.set(segment.name, text);
        stage.style.setProperty(`--sp-${segment.name}`, text);
      }
    }
    for (const threshold of thresholds) {
      const past = (progress.get(threshold.seg) ?? 0) >= threshold.at;
      if (crossed.get(threshold) !== past) {
        crossed.set(threshold, past);
        threshold.apply(past);
      }
    }
    // First write done: the stage now matches the scroll position (reload / deep link).
    document.documentElement.removeAttribute(ATTR_STORY_PENDING);
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const remeasure = () => {
    measure();
    schedule();
  };

  measure();
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", remeasure);
  // Height changes inside the track (web fonts, images, locale) move every segment below them.
  let lastHeight = -1;
  const resizeObserver = new ResizeObserver(([entry]) => {
    const height = entry.contentRect.height;
    if (height === lastHeight) return;
    const first = lastHeight < 0;
    lastHeight = height;
    if (!first) remeasure();
  });
  resizeObserver.observe(track);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", remeasure);
    resizeObserver.disconnect();
    for (const name of written.keys()) stage.style.removeProperty(`--sp-${name}`);
    for (const [threshold, past] of crossed) if (past) threshold.apply(false);
  };
}

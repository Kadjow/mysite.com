// One shared IntersectionObserver for every "enter once" consumer (Reveal, CountUp, diagrams, Hero intro).
const callbacks = new Map<Element, () => void>();
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callback = callbacks.get(entry.target);
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
        callback?.();
      }
    },
    // threshold 0 + bottom margin: tall elements still trigger when their top crosses 90% of the viewport.
    { rootMargin: "0px 0px -10% 0px", threshold: 0 },
  );
  return observer;
}

export function isInViewport(el: Element) {
  const rect = el.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

export function observeOnce(el: Element, onEnter: () => void) {
  callbacks.set(el, onEnter);
  getObserver().observe(el);
  return () => {
    callbacks.delete(el);
    observer?.unobserve(el);
  };
}

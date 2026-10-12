"use client";

import { useEffect, useRef, useState } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";
import { cn } from "@/lib/utils";

type CountUpProps = {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
};

function easeOutQuint(progress: number) {
  return 1 - Math.pow(1 - progress, 5);
}

/**
 * SSR and no-JS render the final value. Only the mid tier counts (blueprint §3): story shows the value lit by the
 * stage, static shows it plain. The count only replays for values the visitor has not seen yet.
 */
export function CountUp({ to, suffix = "", duration = 950, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const { tier } = useMotionPolicy();
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || tier !== "mid" || isInViewport(el)) return;

    let frameId = 0;
    setValue(0);
    const stop = observeOnce(el, () => {
      let start: number | null = null;
      const tick = (now: number) => {
        start ??= now;
        const progress = Math.min((now - start) / duration, 1);
        setValue(Math.round(to * easeOutQuint(progress)));
        if (progress < 1) frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    });

    return () => {
      stop();
      cancelAnimationFrame(frameId);
      setValue(to);
    };
  }, [duration, tier, to]);

  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)}>
      {value}
      {suffix}
    </span>
  );
}

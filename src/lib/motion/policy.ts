export type AmbientPreference = "on" | "off";
/**
 * Presentation tier (blueprint §3):
 *   story  — ≥1200×600, full motion: sticky stage driven by scroll progress
 *   mid    — 768–1199 (or a short ≥1200 window), full motion: independent diagrams, one-shot/reveal only
 *   static — <768 or reduced motion: final states, no system animation
 * No JS ⇒ no attribute ⇒ the CSS defaults, which are the static/final state.
 */
export type Tier = "story" | "mid" | "static";
export type MotionPolicy = { reduced: boolean; ambient: AmbientPreference; tier: Tier };

export const MOTION_STORAGE_KEY = "dag-ambient-motion";
export const ATTR_JS = "data-js";
export const ATTR_MOTION = "data-motion";
export const ATTR_AMBIENT = "data-ambient";
export const ATTR_TIER = "data-tier";
/** Story stage hidden until the driver's first write (reload, back/forward or deep link: scroll is not at 0). */
export const ATTR_STORY_PENDING = "data-story-pending";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
export const WIDE_QUERY = "(min-width: 768px)";
export const STORY_QUERY = "(min-width: 1200px) and (min-height: 600px)";

export function parseStoredAmbient(value: string | null | undefined): AmbientPreference | null {
  return value === "on" || value === "off" ? value : null;
}

export function resolveTier(input: { systemReduced: boolean; wide: boolean; story: boolean }): Tier {
  if (input.systemReduced || !input.wide) return "static";
  return input.story ? "story" : "mid";
}

export function resolveMotionPolicy(input: {
  systemReduced: boolean;
  stored: AmbientPreference | null;
  wide?: boolean;
  story?: boolean;
}): MotionPolicy {
  return {
    reduced: input.systemReduced,
    ambient: input.stored ?? (input.systemReduced ? "off" : "on"),
    tier: resolveTier({ systemReduced: input.systemReduced, wide: input.wide ?? false, story: input.story ?? false }),
  };
}

const q = JSON.stringify;

// Inline in <head>, before first paint. Mirrors resolveMotionPolicy (parity is unit-tested).
// Must never throw: any failure leaves the page static and visible.
export const motionBootstrapScript = `(function(){try{var d=document.documentElement,w=window,r=false,s=null,m=function(x){try{return w.matchMedia(x).matches}catch(e){return false}};r=m(${q(REDUCED_QUERY)});try{s=w.localStorage.getItem(${q(MOTION_STORAGE_KEY)})}catch(e){}if(s!=="on"&&s!=="off")s=null;var t=r||!m(${q(WIDE_QUERY)})?"static":m(${q(STORY_QUERY)})?"story":"mid";d.setAttribute(${q(ATTR_JS)},"");d.setAttribute(${q(ATTR_MOTION)},r?"reduced":"full");d.setAttribute(${q(ATTR_AMBIENT)},s||(r?"off":"on"));d.setAttribute(${q(ATTR_TIER)},t);if(t==="story"){try{var n=w.performance.getEntriesByType("navigation")[0];if(w.location.hash||(n&&n.type!=="navigate"))d.setAttribute(${q(ATTR_STORY_PENDING)},"")}catch(e){}}}catch(e){}})();`;

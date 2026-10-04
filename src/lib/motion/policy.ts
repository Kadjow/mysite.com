export type AmbientPreference = "on" | "off";
export type MotionPolicy = { reduced: boolean; ambient: AmbientPreference };

export const MOTION_STORAGE_KEY = "dag-ambient-motion";
export const ATTR_JS = "data-js";
export const ATTR_MOTION = "data-motion";
export const ATTR_AMBIENT = "data-ambient";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export function parseStoredAmbient(value: string | null | undefined): AmbientPreference | null {
  return value === "on" || value === "off" ? value : null;
}

export function resolveMotionPolicy(input: {
  systemReduced: boolean;
  stored: AmbientPreference | null;
}): MotionPolicy {
  return {
    reduced: input.systemReduced,
    ambient: input.stored ?? (input.systemReduced ? "off" : "on"),
  };
}

const q = JSON.stringify;

// Inline in <head>, before first paint. Mirrors resolveMotionPolicy (parity is unit-tested).
// Must never throw: any failure leaves the page static and visible.
export const motionBootstrapScript = `(function(){try{var d=document.documentElement,r=false,s=null;try{r=window.matchMedia(${q(REDUCED_QUERY)}).matches}catch(e){}try{s=window.localStorage.getItem(${q(MOTION_STORAGE_KEY)})}catch(e){}if(s!=="on"&&s!=="off")s=null;d.setAttribute(${q(ATTR_JS)},"");d.setAttribute(${q(ATTR_MOTION)},r?"reduced":"full");d.setAttribute(${q(ATTR_AMBIENT)},s||(r?"off":"on"))}catch(e){}})();`;

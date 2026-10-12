import {
  ATTR_AMBIENT,
  ATTR_MOTION,
  ATTR_TIER,
  MOTION_STORAGE_KEY,
  REDUCED_QUERY,
  STORY_QUERY,
  WIDE_QUERY,
  parseStoredAmbient,
  resolveMotionPolicy,
  type AmbientPreference,
  type MotionPolicy,
  type Tier,
} from "./policy";

const listeners = new Set<() => void>();
let snapshot: MotionPolicy | null = null;
let started = false;
// Fallback when localStorage is blocked: the choice still holds for this page.
let memoryStored: AmbientPreference | null = null;

function readStored(): AmbientPreference | null {
  try {
    return parseStoredAmbient(window.localStorage.getItem(MOTION_STORAGE_KEY));
  } catch {
    return null;
  }
}

function recompute() {
  const policy = resolveMotionPolicy({
    systemReduced: window.matchMedia(REDUCED_QUERY).matches,
    stored: readStored() ?? memoryStored,
    wide: window.matchMedia(WIDE_QUERY).matches,
    story: window.matchMedia(STORY_QUERY).matches,
  });
  const root = document.documentElement;
  // Only write on change: any attribute write on <html> can invalidate styles across the whole document.
  const motion = policy.reduced ? "reduced" : "full";
  if (root.getAttribute(ATTR_MOTION) !== motion) root.setAttribute(ATTR_MOTION, motion);
  if (root.getAttribute(ATTR_AMBIENT) !== policy.ambient) root.setAttribute(ATTR_AMBIENT, policy.ambient);
  if (root.getAttribute(ATTR_TIER) !== policy.tier) root.setAttribute(ATTR_TIER, policy.tier);
  if (snapshot?.reduced !== policy.reduced || snapshot?.ambient !== policy.ambient || snapshot?.tier !== policy.tier) {
    snapshot = policy;
    listeners.forEach((listener) => listener());
  }
}

function start() {
  if (started) return;
  started = true;
  for (const query of [REDUCED_QUERY, WIDE_QUERY, STORY_QUERY]) {
    window.matchMedia(query).addEventListener("change", recompute);
  }
  window.addEventListener("storage", (event) => {
    if (event.key === MOTION_STORAGE_KEY) recompute();
  });
  recompute();
}

export function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const TIERS: Tier[] = ["story", "mid", "static"];

export function getSnapshot(): MotionPolicy {
  if (!snapshot) {
    const root = document.documentElement;
    const tier = root.getAttribute(ATTR_TIER) as Tier | null;
    snapshot = {
      reduced: root.getAttribute(ATTR_MOTION) === "reduced",
      ambient: root.getAttribute(ATTR_AMBIENT) === "off" ? "off" : "on",
      tier: tier && TIERS.includes(tier) ? tier : "static",
    };
  }
  return snapshot;
}

// The server cannot know the viewport: "static" renders nothing tier-specific (client effects decide after mount).
export const serverSnapshot: MotionPolicy = { reduced: false, ambient: "on", tier: "static" };

export function setAmbient(value: AmbientPreference) {
  memoryStored = value;
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, value);
  } catch {
    // Storage blocked: memoryStored keeps the choice for this page.
  }
  recompute();
}

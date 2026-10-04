import {
  ATTR_AMBIENT,
  ATTR_MOTION,
  MOTION_STORAGE_KEY,
  REDUCED_QUERY,
  parseStoredAmbient,
  resolveMotionPolicy,
  type AmbientPreference,
  type MotionPolicy,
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
  });
  const root = document.documentElement;
  // Only write on change: any attribute write on <html> can invalidate styles across the whole document.
  const motion = policy.reduced ? "reduced" : "full";
  if (root.getAttribute(ATTR_MOTION) !== motion) root.setAttribute(ATTR_MOTION, motion);
  if (root.getAttribute(ATTR_AMBIENT) !== policy.ambient) root.setAttribute(ATTR_AMBIENT, policy.ambient);
  if (snapshot?.reduced !== policy.reduced || snapshot?.ambient !== policy.ambient) {
    snapshot = policy;
    listeners.forEach((listener) => listener());
  }
}

function start() {
  if (started) return;
  started = true;
  window.matchMedia(REDUCED_QUERY).addEventListener("change", recompute);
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

export function getSnapshot(): MotionPolicy {
  if (!snapshot) {
    const root = document.documentElement;
    snapshot = {
      reduced: root.getAttribute(ATTR_MOTION) === "reduced",
      ambient: root.getAttribute(ATTR_AMBIENT) === "off" ? "off" : "on",
    };
  }
  return snapshot;
}

export const serverSnapshot: MotionPolicy = { reduced: false, ambient: "on" };

export function setAmbient(value: AmbientPreference) {
  memoryStored = value;
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, value);
  } catch {
    // Storage blocked: memoryStored keeps the choice for this page.
  }
  recompute();
}

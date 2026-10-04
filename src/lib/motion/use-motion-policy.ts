"use client";

import { useSyncExternalStore } from "react";

import { getSnapshot, serverSnapshot, setAmbient, subscribe } from "@/lib/motion/store";

export function useMotionPolicy() {
  const policy = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  return { ...policy, setAmbient };
}

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { track } from "@/lib/analytics";

export function ThemeToggle({ ariaLabel }: { ariaLabel: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Evita divergência de hidratação: o tema só é conhecido no navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isDark = !mounted || resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={mounted ? isDark : undefined}
      onClick={() => {
        setTheme(isDark ? "light" : "dark");
        track("theme_change", { theme: isDark ? "light" : "dark" });
      }}
      className="flex size-11 items-center justify-center rounded-lg text-fg2 transition-colors hover:text-fg"
    >
      {isDark ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
    </button>
  );
}

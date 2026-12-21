"use client";

import { useEffect, useState } from "react";

/** Hora local de Cascavel (America/Sao_Paulo), atualizada a cada segundo. Só renderiza no navegador. */
export function LocalClock({ locale, variant = "large" }: { locale: string; variant?: "large" | "inline" }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        ...(variant === "large" ? { second: "2-digit" } : {}),
        timeZone: "America/Sao_Paulo",
      }).format(now)
    : variant === "large"
      ? "--:--:--"
      : "--:--";

  if (variant === "inline") {
    return (
      <span className="tabular-nums" suppressHydrationWarning>
        {time}
      </span>
    );
  }

  return (
    <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums" suppressHydrationWarning>
      {time}
    </span>
  );
}

"use client";

import { useFormStatus } from "react-dom";

import type { Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/i18n/set-locale";
import { cn } from "@/lib/utils";

const labels: Record<Locale, string> = { "pt-BR": "PT", "en-US": "EN" };

function Option({ current, locale }: { current: Locale; locale: Locale }) {
  const { pending } = useFormStatus();
  const active = current === locale;
  return (
    <button
      type="submit"
      aria-pressed={active}
      lang={locale}
      disabled={pending}
      className={cn(
        "min-h-11 min-w-9 px-1 font-mono text-[13px] transition-colors",
        active ? "text-fg" : "text-fg3 hover:text-fg",
      )}
    >
      {labels[locale]}
    </button>
  );
}

export function LanguageSwitcher({ currentLocale, label }: { currentLocale: Locale; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center">
      {(["pt-BR", "en-US"] as const).map((locale, index) => (
        <form key={locale} action={setLocaleCookie.bind(null, locale)} className="contents">
          {index > 0 ? (
            <span aria-hidden="true" className="font-mono text-[13px] text-fg3">
              /
            </span>
          ) : null}
          <Option current={currentLocale} locale={locale} />
        </form>
      ))}
    </div>
  );
}

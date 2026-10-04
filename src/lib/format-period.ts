import type { YearMonth } from "../data/career";

const split = (ym: YearMonth) => {
  const [year, month] = ym.split("-").map(Number);
  return { year, month };
};

/** "mai. 2026 – atual" · "fev. – ago. 2024" (same year) · "nov. 2024 – mai. 2026". */
export function formatPeriod(start: YearMonth, end: YearMonth | null, months: readonly string[], present: string) {
  const s = split(start);
  if (!end) return `${months[s.month - 1]} ${s.year} – ${present}`;
  const e = split(end);
  if (s.year === e.year) return `${months[s.month - 1]} – ${months[e.month - 1]} ${e.year}`;
  return `${months[s.month - 1]} ${s.year} – ${months[e.month - 1]} ${e.year}`;
}

export type YearMonth = `${number}-${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12"}`;
export type CareerId = "gocoffee" | "marcondes" | "atlas" | "slingui" | "uniguacu";

// Real periods (site-canonical-facts). Order = card order; lanes are derived, never declared here.
export const CAREER = [
  { id: "gocoffee", kind: "operations", start: "2022-11", end: "2024-12", target: "#gocoffee" },
  { id: "marcondes", kind: "operations", start: "2024-02", end: "2024-08", target: "#marcondes" },
  { id: "atlas", kind: "engineering", start: "2024-11", end: "2026-05", target: "#atlas" },
  { id: "slingui", kind: "engineering", start: "2025-01", end: "2026-03", target: "#slingui" },
  { id: "uniguacu", kind: "engineering", start: "2026-05", end: null, target: "#uniguacu" },
] as const satisfies ReadonlyArray<{
  id: CareerId;
  kind: "engineering" | "operations";
  start: YearMonth;
  end: YearMonth | null;
  target: string;
}>;

export function monthIndex(ym: YearMonth) {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
}

export function currentYearMonth(date: Date): YearMonth {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}` as YearMonth;
}

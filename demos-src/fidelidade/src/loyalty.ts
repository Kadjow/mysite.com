// Regras do programa de fidelidade, no mesmo modelo do sistema real:
// livro-razão de carimbos, ciclo com meta, recompensa e créditos pendentes para o próximo ciclo.

export type Brand = {
  id: string;
  name: string;
  segment: string;
  color: string;
  goal: number;
  minimum: string;
  reward: string;
  item: string;
};

export const brands: Brand[] = [
  { id: "gocoffee", name: "GoCoffee Cascavel", segment: "Cafeteria", color: "#006b54", goal: 10, minimum: "R$ 10", reward: "1 bebida do cardápio, exceto Frappé Secreto", item: "café" },
  { id: "padaria", name: "Padaria Pão de Ouro", segment: "Padaria (exemplo)", color: "#b45309", goal: 8, minimum: "R$ 15", reward: "1 café da manhã completo", item: "compra" },
  { id: "acai", name: "Açaí da Praça", segment: "Açaiteria (exemplo)", color: "#7c3aed", goal: 6, minimum: "R$ 20", reward: "1 açaí de 500 ml", item: "açaí" },
];

export type Entry = { id: number; kind: "stamp" | "pending" | "redeem" | "cancel"; at: number; note?: string };
export type QrPurpose = "stamp" | "redeem";
export type Qr = { token: string; purpose: QrPurpose; expiresAt: number; used: boolean };

export type Card = {
  stamps: number; // carimbos aplicados no ciclo atual
  pending: number; // compras feitas com a recompensa já pronta
  rewardReady: boolean;
  cycles: number; // recompensas já resgatadas
  history: Entry[];
};

export const QR_TTL_MS = 60_000;

export const emptyCard = (): Card => ({ stamps: 0, pending: 0, rewardReady: false, cycles: 0, history: [] });

let seq = 1;
const entry = (kind: Entry["kind"], note?: string): Entry => ({ id: seq++, kind, at: Date.now(), note });

export function issueQr(purpose: QrPurpose): Qr {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return { token, purpose, expiresAt: Date.now() + QR_TTL_MS, used: false };
}

export type ScanResult = { ok: true } | { ok: false; reason: string };

export function validateQr(qr: Qr | null, purpose: QrPurpose): ScanResult {
  if (!qr) return { ok: false, reason: "Nenhum QR na tela do cliente." };
  if (qr.used) return { ok: false, reason: "Este QR já foi usado. Peça um novo ao cliente." };
  if (Date.now() > qr.expiresAt) return { ok: false, reason: "QR expirado. Peça um novo ao cliente." };
  if (qr.purpose !== purpose) return { ok: false, reason: purpose === "stamp" ? "Este QR é de resgate, não de compra." : "Este QR é de compra, não de resgate." };
  return { ok: true };
}

/** Uma compra elegível: carimba o ciclo ou, se a recompensa já está pronta, guarda para o próximo. */
export function addStamp(card: Card, goal: number): Card {
  if (card.rewardReady) return { ...card, pending: card.pending + 1, history: [entry("pending", "Guardado para o próximo cartão"), ...card.history] };
  const stamps = card.stamps + 1;
  return { ...card, stamps, rewardReady: stamps >= goal, history: [entry("stamp"), ...card.history] };
}

/** Resgate: fecha o ciclo, abre outro e aplica os créditos pendentes na ordem em que chegaram. */
export function redeem(card: Card, goal: number): Card {
  if (!card.rewardReady) return card;
  const applied = Math.min(card.pending, goal);
  return {
    stamps: applied,
    pending: card.pending - applied,
    rewardReady: applied >= goal,
    cycles: card.cycles + 1,
    history: [entry("redeem", applied ? `${applied} compra(s) pendente(s) já entraram no novo cartão` : undefined), ...card.history],
  };
}

/** Corrige um carimbo dado por engano, sem apagar o histórico: entra um lançamento de cancelamento. */
export function cancelLast(card: Card): Card {
  if (card.pending > 0) return { ...card, pending: card.pending - 1, history: [entry("cancel", "Compra pendente cancelada"), ...card.history] };
  if (card.stamps === 0 || card.rewardReady) return card;
  return { ...card, stamps: card.stamps - 1, history: [entry("cancel", "Carimbo cancelado com motivo"), ...card.history] };
}

// Painel: segmentos por recência da última compra, como no módulo de inteligência do sistema.
export const segments = [
  { id: "new", name: "Novos", rule: "1ª compra há até 30 dias", count: 18, tone: "ok" },
  { id: "active", name: "Ativos", rule: "Última compra há até 30 dias", count: 142, tone: "ok" },
  { id: "attention", name: "Atenção", rule: "31 a 60 dias sem comprar", count: 37, tone: "warn" },
  { id: "risk", name: "Em risco", rule: "61 a 89 dias sem comprar", count: 21, tone: "risk" },
  { id: "inactive", name: "Inativos", rule: "90 dias ou mais", count: 26, tone: "off" },
  { id: "back", name: "Reativados", rule: "Voltaram depois de 90 dias", count: 9, tone: "ok" },
] as const;

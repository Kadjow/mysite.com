// Fala com o servidor do agente. A lógica do ClawDex roda lá; o navegador só mostra as respostas.
export type Column = { id: string; name: string; category: "new" | "indeterminate" | "done" };
export type Issue = { key: string; title: string; status: string; statusCategoryKey: Column["category"] };
export type Reply =
  | { kind: "help" }
  | { kind: "unknown" }
  | { kind: "ask-issue" }
  | { kind: "not-found"; key: string }
  | { kind: "not-understood"; message: string }
  | { kind: "status"; key: string; title: string; target: string; from: string; to: string; changed: boolean; message: string }
  | {
      kind: "po-check";
      project: string;
      summary: { pending: number; inProgress: number; done: number };
      reading: string[];
      focus: string[];
      refine: { key: string; title: string; reason: string; suggestion: string; connection: string }[];
    };

const ENDPOINT = import.meta.env.VITE_CLAWDEX_API ?? "/api/clawdex";

async function call<T>(init?: RequestInit): Promise<T> {
  const res = await fetch(ENDPOINT, { ...init, headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as T;
}

export const api = {
  initial: () => call<{ project: string; columns: Column[]; issues: Issue[] }>(),
  send: (body: { message: string; issues: { key: string; status: string }[]; pending: string | null }) =>
    call<{ reply: Reply; issues: Issue[]; pending: string | null }>({ method: "POST", body: JSON.stringify(body) }),
};

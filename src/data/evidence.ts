export type CapabilityId = "web" | "mobile" | "product" | "architecture" | "ai";
export type SourceId =
  | "uniguacu" | "atlas" | "slingui" | "marcondes" | "devbox" | "clawdex"
  | "spark" | "pdfTranscribe" | "formApi" | "postIa" | "unipds";
export type Pillar = "web" | "mobile" | "product" | "ai";

export const CAPABILITIES = {
  web: { pillar: "web", status: "core" },
  mobile: { pillar: "mobile", status: "core" },
  product: { pillar: "product", status: "core" },
  architecture: { status: "core" },
  ai: { pillar: "ai", status: "deepening" },
} as const satisfies Record<CapabilityId, { pillar?: Pillar; status: "core" | "deepening" }>;

export const SOURCES = {
  uniguacu: { kind: "experience", target: "#uniguacu" },
  atlas: { kind: "experience", target: "#atlas" },
  slingui: { kind: "experience", target: "#slingui" },
  marcondes: { kind: "experience", target: "#marcondes" },
  devbox: { kind: "project", target: "#devbox" },
  clawdex: { kind: "project", target: "#clawdex" },
  spark: { kind: "project", target: "#spark" },
  pdfTranscribe: { kind: "project", target: "#pdfTranscribe" },
  formApi: { kind: "lab" },
  postIa: { kind: "lab" },
  unipds: { kind: "education" },
} as const satisfies Record<SourceId, { kind: "experience" | "project" | "lab" | "education"; target?: `#${string}` }>;

/** Which capability has evidence where. Order per capability = display order. */
export const EVIDENCE = {
  web: ["uniguacu", "slingui", "pdfTranscribe"],
  mobile: ["atlas", "spark", "formApi"],
  product: ["atlas", "slingui", "uniguacu", "marcondes", "clawdex"],
  architecture: ["atlas", "slingui", "devbox"],
  ai: ["clawdex", "postIa", "devbox", "unipds"],
} as const satisfies Record<CapabilityId, readonly SourceId[]>;

/** Matrix columns: experiences, then projects, labs, education. */
export const SOURCE_ORDER = [
  "uniguacu", "atlas", "slingui", "marcondes",
  "devbox", "clawdex", "spark", "pdfTranscribe",
  "formApi", "postIa", "unipds",
] as const satisfies readonly SourceId[];

export const hasEvidence = (capability: CapabilityId, source: SourceId) =>
  (EVIDENCE[capability] as readonly SourceId[]).includes(source);

/** Anchor of a source on the page, when it has one (labs and education do not). */
export const targetOf = (source: SourceId): string | undefined => (SOURCES[source] as { target?: string }).target;

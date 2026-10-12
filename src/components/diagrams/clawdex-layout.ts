import type { Point } from "./diagram-utils";

// ClawDex diagram geometry and stages, shared by the inline figure (mid/static tiers) and the story stage (T6).
// Type-only import: node --test loads this module without module resolution.

/*
 * Stages on --p (G4: calibrate here only). INVARIANT (unit + e2e tested): `human` ends before `gateOpen` starts.
 * Every stage ends at or before 1.
 *   nodes     0.00–0.10   Discord · agent · Linear
 *   edges     0.05–0.20   Discord → agent ↔ Linear
 *   memory    0.15–0.25
 *   read      0.20–0.35   read lane flows freely to the end
 *   preview   0.30–0.42   mutation lane reaches PREVIEW and the closed gate
 *   waiting   0.42–0.50   gate shown CLOSED, "waiting for human"
 *   human     0.50–0.65   human node appears, confirmation line draws to the gate
 *   gateOpen  0.65–0.72   gate opens, "confirmed"
 *   execute   0.72–0.90   the lane continues to EXECUTE
 */
export const RANGES = {
  nodes: [0, 0.1], edges: [0.05, 0.2], memory: [0.15, 0.25], read: [0.2, 0.35], preview: [0.3, 0.42],
  waiting: [0.42, 0.5], humanNode: [0.5, 0.56], humanLine: [0.56, 0.65], gateOpen: [0.65, 0.72], execute: [0.72, 0.9],
} as const;

export type ClawdexLayout = {
  w: number;
  h: number;
  vertical: boolean;
  discord: Point;
  agent: Point;
  linear: Point;
  split: Point; // where the agent's trunk splits into the two lanes
  readCorner: Point; // horizontal layout only: the read lane turns here
  readEnd: Point;
  preview: Point;
  gate: Point;
  confirmed: Point;
  execute: Point;
  human: Point;
  // labels
  discordLabel: Point;
  agentLabel: Point;
  linearLabel: Point;
  memoryLabel: Point;
  readLabel: Point;
  freeLabel: Point;
  mutationLabel: Point;
  humanLabel: Point;
  previewLabel: Point;
  waitingLabel: Point;
  confirmedLabel: Point;
  executeLabel: Point;
};

export const HORIZONTAL: ClawdexLayout = {
  w: 720,
  h: 300,
  vertical: false,
  discord: { x: 60, y: 60 },
  agent: { x: 300, y: 60 },
  linear: { x: 600, y: 60 },
  split: { x: 300, y: 170 },
  readCorner: { x: 300, y: 250 },
  readEnd: { x: 660, y: 250 },
  preview: { x: 380, y: 170 },
  gate: { x: 490, y: 170 },
  confirmed: { x: 580, y: 170 },
  execute: { x: 670, y: 170 },
  human: { x: 490, y: 112 },
  discordLabel: { x: 60, y: 36 },
  agentLabel: { x: 300, y: 36 },
  linearLabel: { x: 600, y: 36 },
  memoryLabel: { x: 284, y: 100 },
  readLabel: { x: 312, y: 230 },
  freeLabel: { x: 660, y: 230 },
  mutationLabel: { x: 312, y: 192 },
  humanLabel: { x: 508, y: 112 },
  previewLabel: { x: 380, y: 150 },
  waitingLabel: { x: 490, y: 212 },
  confirmedLabel: { x: 580, y: 150 },
  executeLabel: { x: 670, y: 194 },
};

export const VERTICAL: ClawdexLayout = {
  w: 250,
  h: 590,
  vertical: true,
  discord: { x: 35, y: 36 },
  agent: { x: 125, y: 36 },
  linear: { x: 205, y: 36 },
  split: { x: 125, y: 200 },
  readCorner: { x: 125, y: 200 },
  readEnd: { x: 236, y: 200 },
  preview: { x: 50, y: 270 },
  gate: { x: 50, y: 370 },
  confirmed: { x: 50, y: 455 },
  execute: { x: 50, y: 535 },
  human: { x: 205, y: 370 },
  discordLabel: { x: 35, y: 66 },
  agentLabel: { x: 125, y: 66 },
  linearLabel: { x: 205, y: 70 },
  memoryLabel: { x: 140, y: 132 },
  readLabel: { x: 140, y: 182 },
  // Below the read lane, at its end: on one line with "read" the two words touched in pt-BR ("LEITURALIVRE").
  freeLabel: { x: 236, y: 218 },
  mutationLabel: { x: 4, y: 232 },
  humanLabel: { x: 205, y: 346 },
  previewLabel: { x: 68, y: 270 },
  waitingLabel: { x: 68, y: 398 },
  confirmedLabel: { x: 68, y: 455 },
  executeLabel: { x: 68, y: 535 },
};

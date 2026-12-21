/**
 * Eventos de interação enviados ao dataLayer do Google Tag Manager.
 * Sem GTM configurado (ou sem consentimento), o evento só fica na fila e nada é enviado.
 */
type DataLayerEvent = Record<string, unknown> & { event: string };

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[] | unknown[];
  }
}

export type TrackEvent =
  | "contact_click"
  | "cta_click"
  | "case_open"
  | "demo_open"
  | "project_filter"
  | "palette_open"
  | "palette_command"
  | "resume_download"
  | "outbound_click"
  | "language_change"
  | "theme_change";

export function track(event: TrackEvent, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  (window.dataLayer as DataLayerEvent[]).push({ event, ...params });
}

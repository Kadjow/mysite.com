/**
 * Google Tag Manager. O ID do contêiner é público (aparece no HTML de qualquer site com GTM).
 * Vazio = nenhum script de rastreamento é carregado e o aviso de cookies não aparece.
 */
export const analytics = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "GTM-WZHKDG8H",
  consentKey: "dag-consent",
} as const;

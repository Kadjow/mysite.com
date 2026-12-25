export const profile = {
  resumeUrl: "/diogo-arthur-gulhak-curriculo.pdf",
  resumeUrlEn: "/diogo-arthur-gulhak-resume.pdf",
} as const;

/** Currículo no idioma da página: inglês para en-US, português para o resto. */
export function resumeFor(locale: string) {
  return locale.startsWith("en") ? profile.resumeUrlEn : profile.resumeUrl;
}

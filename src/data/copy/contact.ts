import type { Language, Translation } from "./types"

export const contact: Record<Language, Translation["contact"]> = {
  it: {
    title: "Contatti",
    lead: "Raccontami cosa fai e cosa vorresti che il sito facesse per te. Bastano due righe. Se un sito ce l'hai già, mandami il link e ci guardo dentro.",
    emailCta: "Mandami due righe",
    instagramCta: "Instagram",
    githubCta: "GitHub",
  },
  en: {
    title: "Contact",
    lead: "Tell me what you do and what you'd like the site to do for you. Two lines are enough. If you already have a site, send me the link and I'll look inside.",
    emailCta: "Drop me a line",
    instagramCta: "Instagram",
    githubCta: "GitHub",
  },
}

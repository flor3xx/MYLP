import type { Language, Translation } from "./types"

export const contact: Record<Language, Translation["contact"]> = {
  it: {
    title: "Contatti",
    lead: "Raccontami il tuo progetto: cosa fai, a chi ti rivolgi, cosa deve fare il sito.",
    emailCta: "Scrivimi una mail",
    instagramCta: "Instagram",
    githubCta: "GitHub",
  },
  en: {
    title: "Contact",
    lead: "Tell me about your project: what you do, who it is for, what the website needs to do.",
    emailCta: "Send me an email",
    instagramCta: "Instagram",
    githubCta: "GitHub",
  },
}

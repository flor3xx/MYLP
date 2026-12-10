import type { Language, Translation } from "./types"

export const nav: Record<Language, Translation["nav"]> = {
  it: {
    languageToggle: "Switch to English",
  },
  en: {
    languageToggle: "Passa all'italiano",
  },
}

export const meta: Record<Language, Translation["meta"]> = {
  it: {
    title: "Nicolò Florean: il tuo sito, smontato e costruito meglio",
    description:
      "Sono Nicolò Florean, sviluppatore web. Faccio siti, landing, web app e 3D pensati per il telefono. Raccontami il tuo progetto in una mail.",
  },
  en: {
    title: "Nicolò Florean: your website, taken apart and built better",
    description:
      "I'm Nicolò Florean, a web developer. I build websites, landing pages, web apps and 3D made for the phone. Tell me about your project in an email.",
  },
}

export const footer: Record<Language, Translation["footer"]> = {
  it: { copyright: "© {year} Nicolò Florean" },
  en: { copyright: "© {year} Nicolò Florean" },
}

export const aria: Record<Language, Translation["aria"]> = {
  it: { skipToContent: "Vai al contenuto" },
  en: { skipToContent: "Skip to content" },
}

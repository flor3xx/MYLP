import type { Language, Translation } from "./types"

export const nav: Record<Language, Translation["nav"]> = {
  it: {
    links: [
      { label: "Cosa faccio", href: "#cosa-faccio" },
      { label: "Progetti", href: "#progetti" },
      { label: "Metodo", href: "#metodo" },
    ],
    ariaLabel: "Sezioni della pagina",
    languageToggle: "Switch to English",
  },
  en: {
    links: [
      { label: "What I do", href: "#cosa-faccio" },
      { label: "Projects", href: "#progetti" },
      { label: "Process", href: "#metodo" },
    ],
    ariaLabel: "Page sections",
    languageToggle: "Passa all'italiano",
  },
}

export const meta: Record<Language, Translation["meta"]> = {
  it: {
    title: "Nicolò Florean, sviluppatore: il tuo sito, smontato e costruito meglio",
    description:
      "Progetto e costruisco siti, web app ed esperienze 3D pensate prima di tutto per il telefono. Scrivimi per il tuo progetto.",
  },
  en: {
    title: "Nicolò Florean, developer: your website, taken apart and built better",
    description:
      "I design and build websites, web apps and 3D experiences made for the phone first. Get in touch about your project.",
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

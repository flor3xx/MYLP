import type { Language, Translation } from "./types"

export const nav: Record<Language, Translation["nav"]> = {
  it: {
    links: [
      { label: "Cosa faccio", href: "#cosa-faccio" },
      { label: "Progetti", href: "#progetti" },
      { label: "Metodo", href: "#metodo" },
      { label: "Contatti", href: "#contatti" },
    ],
    ariaLabel: "Sezioni della pagina",
    languageToggle: "Switch to English",
  },
  en: {
    links: [
      { label: "What I do", href: "#cosa-faccio" },
      { label: "Projects", href: "#progetti" },
      { label: "Process", href: "#metodo" },
      { label: "Contact", href: "#contatti" },
    ],
    ariaLabel: "Page sections",
    languageToggle: "Passa all'italiano",
  },
}

export const meta: Record<Language, Translation["meta"]> = {
  it: {
    title: "Nicolò Florean — Sviluppatore · Siti che si fanno ricordare",
    description:
      "Sviluppatore: siti web, web app e grafica 3D. Costruisco siti veloci e curati. Scrivimi per il tuo progetto.",
  },
  en: {
    title: "Nicolò Florean — Developer · Websites people remember",
    description:
      "Developer: websites, web apps, and 3D graphics. I build fast, polished websites. Get in touch for your project.",
  },
}

export const footer: Record<Language, Translation["footer"]> = {
  it: { copyright: "© {year} nicolò florean", credit: "Codice in React." },
  en: { copyright: "© {year} nicolò florean", credit: "Code in React." },
}

export const aria: Record<Language, Translation["aria"]> = {
  it: { skipToContent: "Vai al contenuto" },
  en: { skipToContent: "Skip to content" },
}

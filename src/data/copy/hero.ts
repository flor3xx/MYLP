import type { Language, Translation } from "./types"

export const hero: Record<Language, Translation["hero"]> = {
  it: {
    title: "Il tuo sito, smontato e costruito meglio.",
    lead: "Sono Nicolò Florean, sviluppatore. Progetto e costruisco siti, web app ed esperienze 3D pensate prima di tutto per il telefono.",
    contactCta: "Scrivimi una mail",
    moreCta: "Vedi i progetti",
    callouts: [
      { name: "Vetro", sub: "esperienza" },
      { name: "Interfaccia", sub: "siti e landing" },
      { name: "Codice", sub: "web app" },
      { name: "Motore", sub: "3D e animazioni" },
    ],
  },
  en: {
    title: "Your website, taken apart and built better.",
    lead: "I'm Nicolò Florean, a developer. I design and build websites, web apps and 3D experiences made for the phone first.",
    contactCta: "Send me an email",
    moreCta: "See the projects",
    callouts: [
      { name: "Glass", sub: "experience" },
      { name: "Interface", sub: "landing pages" },
      { name: "Code", sub: "web apps" },
      { name: "Engine", sub: "3D and animation" },
    ],
  },
}

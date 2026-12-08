import type { Language, Translation } from "./types"

export const hero: Record<Language, Translation["hero"]> = {
  it: {
    title: "Il tuo sito, smontato e costruito meglio.",
    lead: "Sono Nicolò Florean, sviluppatore. Siti, web app e 3D pensati per il telefono.",
    contactCta: "Scrivimi una mail",
    phoneAlt: "Uno smartphone visto di tre quarti.",
    explodedAlt: "Lo stesso smartphone smontato: vetro, schermo, scheda e batteria separati.",
  },
  en: {
    title: "Your website, taken apart and built better.",
    lead: "I'm Nicolò Florean, a developer. Websites, web apps and 3D, made for the phone.",
    contactCta: "Send me an email",
    phoneAlt: "A smartphone seen at three quarters.",
    explodedAlt: "The same smartphone taken apart: glass, screen, board and battery pulled apart.",
  },
}

import type { Language, Translation } from "./types"

export const hero: Record<Language, Translation["hero"]> = {
  it: {
    title: "Il tuo sito, smontato e costruito meglio.",
    lead: "Sono Nicolò, sviluppatore. Faccio siti, web app e 3D per il telefono che hai in mano.",
    contactCta: "Mandami due righe",
    phoneAlt: "Uno smartphone visto di tre quarti, ancora tutto intero.",
    explodedAlt: "Lo stesso smartphone smontato: vetro, schermo, scheda e batteria separati.",
  },
  en: {
    title: "Your website, taken apart and built better.",
    lead: "I'm Nicolò, a developer. I build websites, web apps and 3D for the phone in your hand.",
    contactCta: "Drop me a line",
    phoneAlt: "A smartphone seen at three quarters, still in one piece.",
    explodedAlt: "The same smartphone taken apart: glass, screen, board and battery pulled apart.",
  },
}

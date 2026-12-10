import type { Language, Translation } from "./types"

// One per phone part, in focus order: glass, screen, board, battery.
export const services: Record<Language, Translation["services"]> = {
  it: {
    title: "Cosa c'è dentro",
    items: [
      { title: "L'esperienza", short: "L'esperienza", copy: "Il vetro è ciò che tocchi. Decido cosa si vede per primo, dove cade il pollice e cosa spinge a contattarti." },
      { title: "Siti e landing page", short: "Siti e landing", copy: "Lo schermo è dove ti leggono. Pagine che si aprono in fretta e si capiscono al volo, SEO di base compresa." },
      { title: "Web app", short: "Web app", copy: "La scheda è il cervello. Web app e strumenti interni, dal primo prototipo alla dashboard che usi ogni giorno." },
      { title: "3D e animazioni", short: "3D e animazioni", copy: "La batteria è quella che il 3D di solito si mangia. Io lo tengo leggero, fluido anche su un telefono medio." },
    ],
  },
  en: {
    title: "What's inside",
    items: [
      { title: "The experience", short: "The experience", copy: "The glass is what you touch. I decide what comes first, where the thumb lands and what gets people to write." },
      { title: "Sites and landing pages", short: "Websites", copy: "The screen is where people read you. Pages that load fast and make sense at a glance, basic SEO included." },
      { title: "Web apps", short: "Web apps", copy: "The board is the brain. Web apps and internal tools, from a first prototype to a dashboard you use daily." },
      { title: "3D and animation", short: "3D and motion", copy: "The battery is what 3D usually eats alive. I keep mine light enough to run smooth on an average phone." },
    ],
  },
}

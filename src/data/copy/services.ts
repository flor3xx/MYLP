import type { Language, Translation } from "./types"

// One per phone part, in focus order: glass, screen, board, battery.
export const services: Record<Language, Translation["services"]> = {
  it: {
    title: "Cosa faccio",
    items: [
      { title: "L'esperienza", short: "L'esperienza", copy: "Cosa vede chi arriva dal telefono, in che ordine, cosa tocca." },
      { title: "Siti e landing page", short: "Siti e landing", copy: "Veloci, chiari, con SEO di base." },
      { title: "Web app", short: "Web app", copy: "Strumenti interni, dal prototipo alla dashboard." },
      { title: "3D e animazioni", short: "3D e animazioni", copy: "Leggere, fluide anche su un telefono medio." },
    ],
  },
  en: {
    title: "What I do",
    items: [
      { title: "The experience", short: "The experience", copy: "What people arriving from their phone see, in what order, what they tap." },
      { title: "Websites and landing pages", short: "Websites", copy: "Fast, clear, with basic SEO." },
      { title: "Web apps", short: "Web apps", copy: "Internal tools, from prototype to dashboard." },
      { title: "3D and animation", short: "3D and motion", copy: "Light, smooth even on an average phone." },
    ],
  },
}

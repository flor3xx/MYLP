import type { Language, Translation } from "./types"

export const services: Record<Language, Translation["services"]> = {
  it: {
    title: "Ogni sito ha quattro strati. Li curo tutti.",
    items: [
      { name: "Vetro", copy: "L'esperienza: cosa vede chi arriva dal telefono, in che ordine, cosa tocca." },
      { name: "Interfaccia", copy: "Siti e landing page veloci, con SEO di base." },
      { name: "Codice", copy: "Web app e strumenti interni, dal prototipo alla dashboard." },
      { name: "Motore", copy: "Scene 3D e animazioni leggere, fluide anche su un telefono medio." },
    ],
  },
  en: {
    title: "Every website has four layers. I take care of all of them.",
    items: [
      { name: "Glass", copy: "The experience: what people coming from their phone see, in what order, what they tap." },
      { name: "Interface", copy: "Fast websites and landing pages, with basic SEO." },
      { name: "Code", copy: "Web apps and internal tools, from prototype to dashboard." },
      { name: "Engine", copy: "Light 3D scenes and animation that run smoothly even on an average phone." },
    ],
  },
}

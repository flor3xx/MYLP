import type { Language, Project, Translation } from "./types"

// Facts: docs/projects-facts.md.
const base = {
  luciomior: {
    slug: "luciomior",
    title: "Lucio Mior",
    url: "https://luciomior.eu",
    tech: ["React", "Vite", "Tailwind"],
    still: "/media/phone-luciomior.webp",
    roles: [],
    screen: "/media/luciomior-screen.jpg",
  },
  arcanorda: {
    slug: "arcanorda",
    title: "Arcanorda",
    url: "https://arcanorda.arcanorda-info.workers.dev/",
    tech: ["Preact", "three.js", "Supabase"],
    still: "/media/phone-arcanorda.webp",
    screen: "/media/arcanorda-screen.jpg",
  },
} as const

const it: Project[] = [
  { ...base.luciomior, tagline: "Inchiostro e Anima, il sito del poeta Lucio Mior. Le sue poesie e i suoi libri, in un posto solo. L'ho fatto per un amico, gratis.", cta: "Sfoglia il sito" },
  {
    ...base.arcanorda,
    tagline: "Un roguelike co-op che si gioca nel browser, fino a quattro giocatori per stanza. L'ho fatto con degli amici, per il gusto di farlo.",
    cta: "Fai una partita",
    roles: ["Frontend e UI", "Game design", "Multiplayer", "Pixel art"],
  },
]

const en: Project[] = [
  { ...base.luciomior, tagline: "Inchiostro e Anima, the website of poet Lucio Mior. His poems and books, all in one place. I built it for a friend, for free.", cta: "Browse the site" },
  {
    ...base.arcanorda,
    tagline: "A co-op roguelike you play in the browser, up to four players per room. I built it with friends, just for the fun of it.",
    cta: "Start a run",
    roles: ["Frontend and UI", "Game design", "Multiplayer", "Pixel art"],
  },
]

export const projects: Record<Language, Translation["projects"]> = {
  it: { title: "Dal mio banco di lavoro", techLabel: "Tecnologie", items: it },
  en: { title: "Off my workbench", techLabel: "Stack", items: en },
}

export const PHONE = {
  model: "/models/phone.glb",
  assembled: "/media/phone-assembled.webp",
  lit: "/media/phone-lit.webp",
  exploded: "/media/phone-exploded.webp",
} as const

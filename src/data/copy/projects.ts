import type { Language, Project, Translation } from "./types"

// Facts: docs/projects-facts.md.
const base = {
  luciomior: {
    slug: "luciomior",
    title: "Lucio Mior",
    url: "https://luciomior.eu",
    tech: ["React", "Vite", "Tailwind"],
    still: "/media/book-open.webp",
    model: "/models/book.glb",
    callouts: [],
  },
  arcanorda: {
    slug: "arcanorda",
    title: "Arcanorda",
    url: "https://arcanorda.arcanorda-info.workers.dev/",
    tech: ["Preact", "three.js", "Supabase"],
    still: "/media/rune-shattered.webp",
    model: "/models/rune.glb",
  },
} as const

const it: Project[] = [
  { ...base.luciomior, tagline: "Inchiostro e Anima, il sito di un poeta.", cta: "Apri il sito" },
  {
    ...base.arcanorda,
    tagline: "Un roguelike co-op che si gioca dal browser, fatto con un gruppo di amici.",
    cta: "Gioca ora",
    callouts: [{ name: "Frontend e UI" }, { name: "Game design" }, { name: "Multiplayer" }, { name: "Pixel art" }],
  },
]

const en: Project[] = [
  { ...base.luciomior, tagline: "Inchiostro e Anima, a poet's website.", cta: "Open the site" },
  {
    ...base.arcanorda,
    tagline: "A co-op roguelike you play in the browser, built with a group of friends.",
    cta: "Play now",
    callouts: [{ name: "Frontend and UI" }, { name: "Game design" }, { name: "Multiplayer" }, { name: "Pixel art" }],
  },
]

export const projects: Record<Language, Translation["projects"]> = {
  it: { title: "Due progetti", techLabel: "Tecnologie", items: it },
  en: { title: "Two projects", techLabel: "Stack", items: en },
}

export const PHONE = {
  model: "/models/phone.glb",
  assembled: "/media/phone-assembled.webp",
  exploded: "/media/phone-exploded.webp",
} as const

import type { Language, Project, Translation } from "./types"

const media = (slug: string) => ({
  mp4: `/media/${slug}.mp4`,
  webm: `/media/${slug}.webm`,
  poster: `/media/${slug}-poster.jpg`,
})

// Facts: docs/projects-facts.md.
const base = {
  luciomior: {
    slug: "luciomior",
    title: "Lucio Mior",
    url: "https://luciomior.eu",
    tech: ["React", "Vite", "Tailwind", "Framer Motion"],
    media: media("luciomior"),
    model: "/models/book.glb",
  },
  arcanorda: {
    slug: "arcanorda",
    title: "Arcanorda",
    url: "https://arcanorda.arcanorda-info.workers.dev/",
    tech: ["Preact", "three.js", "Supabase", "PeerJS"],
    media: media("arcanorda"),
    model: "/models/rune.glb",
  },
} as const

const it: Project[] = [
  {
    ...base.luciomior,
    tagline: "Inchiostro e Anima, il sito di un poeta.",
    description: "Progetto per un amico: un sito editoriale con biografia, archivio delle poesie e libri.",
    cta: "Apri il sito",
    callouts: [
      { name: "Copertina", sub: "la home" },
      { name: "Biografia", sub: "chi è Lucio" },
      { name: "Poesie", sub: "l'archivio completo" },
      { name: "Libri", sub: "i volumi pubblicati" },
    ],
  },
  {
    ...base.arcanorda,
    tagline: "Un roguelike co-op che si gioca dal browser.",
    description: "Fatto con un gruppo di amici. Avventura, sopravvivenza e co-op fino a 4 giocatori.",
    cta: "Gioca ora",
    callouts: [{ name: "Frontend e UI" }, { name: "Game design" }, { name: "Multiplayer" }, { name: "Pixel art" }],
  },
]

const en: Project[] = [
  {
    ...base.luciomior,
    tagline: "Inchiostro e Anima, a poet's website.",
    description: "Made for a friend: an editorial website with a biography, the poetry archive and the books.",
    cta: "Open the site",
    callouts: [
      { name: "Cover", sub: "the home page" },
      { name: "Biography", sub: "who Lucio is" },
      { name: "Poems", sub: "the full archive" },
      { name: "Books", sub: "the published volumes" },
    ],
  },
  {
    ...base.arcanorda,
    tagline: "A co-op roguelike you play in the browser.",
    description: "Built with a group of friends. Adventure, survival and co-op for up to 4 players.",
    cta: "Play now",
    callouts: [{ name: "Frontend and UI" }, { name: "Game design" }, { name: "Multiplayer" }, { name: "Pixel art" }],
  },
]

export const projects: Record<Language, Translation["projects"]> = {
  it: { title: "Progetti", techLabel: "Tecnologie", items: it },
  en: { title: "Projects", techLabel: "Stack", items: en },
}

export const HERO_MEDIA = {
  model: "/models/phone.glb",
  poster: "/media/hero-poster.webp",
} as const

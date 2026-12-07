import type { Language, Project, Translation } from "./types"

const media = (slug: string) => ({
  mp4: `/media/${slug}.mp4`,
  webm: `/media/${slug}.webm`,
  poster: `/media/${slug}-poster.jpg`,
})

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
    // TODO: confirm the exact stack with the team before shipping.
    tech: [],
    media: media("arcanorda"),
    model: "/models/rune.glb",
  },
} as const

const it: Project[] = [
  {
    ...base.luciomior,
    tagline: "Inchiostro e Anima",
    description:
      "Sito editoriale per un poeta. Fatto per un amico, senza scopo commerciale: le poesie al centro, il resto in silenzio.",
    role: "Design e sviluppo", // TODO: confirm role wording with Nicolò
    cta: "Visita",
  },
  {
    ...base.arcanorda,
    tagline: "Roguelike survivor cooperativo, nel browser",
    description:
      "Un gioco web co-op costruito con un gruppo di amici: si sopravvive a ondate di nemici, insieme.",
    role: "Frontend e UI, game design, backend e multiplayer, pixel art",
    cta: "Gioca",
  },
]

const en: Project[] = [
  {
    ...base.luciomior,
    tagline: "Inchiostro e Anima",
    description:
      "An editorial site for a poet. Made for a friend, non-commercial: the poems up front, everything else quiet.",
    role: "Design and development",
    cta: "Visit",
  },
  {
    ...base.arcanorda,
    tagline: "A co-op roguelike survivor, in the browser",
    description:
      "A co-op web game built with a team of friends: survive waves of enemies, together.",
    role: "Frontend and UI, game design, backend and multiplayer, pixel art",
    cta: "Play",
  },
]

export const projects: Record<Language, Translation["projects"]> = {
  it: { eyebrow: "Progetti", title: "Progetti selezionati.", roleLabel: "Ruolo", techLabel: "Tecnologie", items: it },
  en: { eyebrow: "Projects", title: "Selected work.", roleLabel: "Role", techLabel: "Stack", items: en },
}

export const HERO_MEDIA = {
  model: "/models/phone.glb",
  poster: "/media/hero-poster.jpg",
} as const

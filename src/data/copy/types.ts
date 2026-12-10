export type Language = "it" | "en"

/** One short label of an exploded drawing. */
export type Callout = { name: string; sub?: string }

export type Project = {
  slug: string
  title: string
  tagline: string
  tech: readonly string[]
  url: string
  cta: string
  /** Rune / book callouts shown in the 3D, if any. */
  callouts: readonly Callout[]
  /** Fallback still of the project's 3D object. */
  still: string
  model: string
}

export type Translation = {
  nav: {
    languageToggle: string
  }
  hero: {
    title: string
    lead: string
    contactCta: string
    /** Fallback-mode alt text of the phone stills. */
    phoneAlt: string
    explodedAlt: string
  }
  services: {
    title: string
    /** One per phone part, in focus order: glass, screen, board, battery. */
    items: readonly { title: string; short: string; copy: string }[]
  }
  projects: {
    title: string
    techLabel: string
    items: readonly Project[]
  }
  meta: {
    title: string
    description: string
  }
  method: {
    title: string
    lead: string
    steps: readonly { title: string; copy: string }[]
  }
  contact: {
    title: string
    lead: string
    emailCta: string
    instagramCta: string
    githubCta: string
  }
  footer: {
    copyright: string
  }
  aria: {
    skipToContent: string
  }
}

export type TranslationKey = keyof Translation

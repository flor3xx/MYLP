export type Language = "it" | "en"

export type Project = {
  slug: string
  title: string
  tagline: string
  tech: readonly string[]
  url: string
  cta: string
  /** What Nicolò did on it, if worth listing. */
  roles: readonly string[]
  /** Fallback still: the phone showing the project. */
  still: string
  /** Tall capture of the site, scrolled on the phone's display. */
  screen: string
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

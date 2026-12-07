export type Language = "it" | "en"

/** One labeled part of an exploded drawing: the layer name plus an optional short note. */
export type Callout = { name: string; sub?: string }

export type Project = {
  slug: string
  title: string
  tagline: string
  description: string
  tech: readonly string[]
  url: string
  cta: string
  callouts: readonly Callout[]
  media: { mp4: string; webm: string; poster: string }
  model: string
}

export type Translation = {
  nav: {
    links: readonly { label: string; href: string }[]
    ariaLabel: string
    languageToggle: string
  }
  hero: {
    title: string
    lead: string
    contactCta: string
    moreCta: string
    callouts: readonly Callout[]
  }
  services: {
    title: string
    items: readonly { name: string; copy: string }[]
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

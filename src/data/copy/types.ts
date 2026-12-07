export type Language = "it" | "en"

export type Project = {
  slug: string
  title: string
  tagline: string
  description: string
  role: string
  tech: readonly string[]
  url: string
  cta: string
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
    eyebrow: string
    title: string
    lead: string
    contactCta: string
    moreCta: string
    motionCta: string
  }
  services: {
    eyebrow: string
    title: string
    lead: string
    items: readonly { name: string; copy: string; tags: string }[]
  }
  projects: {
    eyebrow: string
    title: string
    roleLabel: string
    techLabel: string
    items: readonly Project[]
  }
  meta: {
    title: string
    description: string
  }
  method: {
    eyebrow: string
    title: string
    steps: readonly { title: string; copy: string }[]
  }
  contact: {
    eyebrow: string
    title: string
    lead: string
    email: string
    instagramHandle: string
    instagramUrl: string
    githubLabel: string
    githubUrl: string
    emailCta: string
    instagramCta: string
    githubCta: string
  }
  footer: {
    copyright: string
    credit: string
  }
  aria: {
    skipToContent: string
  }
}

export type TranslationKey = keyof Translation

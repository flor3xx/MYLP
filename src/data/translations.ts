import { contact } from "./copy/contact"
import { hero } from "./copy/hero"
import { method } from "./copy/method"
import { aria, footer, meta, nav } from "./copy/nav"
import { projects } from "./copy/projects"
import { services } from "./copy/services"
import type { Language, Translation } from "./copy/types"

export type { Callout, Language, Project, Translation, TranslationKey } from "./copy/types"

const build = (l: Language): Translation => ({
  nav: nav[l],
  hero: hero[l],
  services: services[l],
  projects: projects[l],
  meta: meta[l],
  method: method[l],
  contact: contact[l],
  footer: footer[l],
  aria: aria[l],
})

export const translations: Record<Language, Translation> = { it: build("it"), en: build("en") }

export function t(language: Language): Translation {
  return translations[language]
}

import { useMemo } from "react"
import { setLanguage } from "../app/language"
import type { Language, Translation } from "../data/translations"
import { useScrollSpy } from "../hooks/useScrollSpy"

export default function Nav({ copy, language }: { copy: Translation; language: Language }) {
  const ids = useMemo(() => copy.nav.links.map((link) => link.href.slice(1)), [copy.nav.links])
  const activeId = useScrollSpy(ids)
  const other: Language = language === "it" ? "en" : "it"

  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="nav__brand" href="#top">
          nicolò florean
        </a>
        <nav className="nav__links" aria-label={copy.nav.ariaLabel}>
          {copy.nav.links.map((link) => (
            <a key={link.href} href={link.href} aria-current={activeId === link.href.slice(1) ? "location" : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
        <button type="button" className="nav__lang" onClick={() => setLanguage(other)} aria-label={copy.nav.languageToggle}>
          {other.toUpperCase()}
        </button>
      </div>
    </header>
  )
}

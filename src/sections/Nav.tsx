import { setLanguage } from "../app/language"
import type { Language, Translation } from "../data/translations"

export default function Nav({ copy, language }: { copy: Translation; language: Language }) {
  return (
    <header className="nav">
      <div className="wrap nav__inner">
        <a className="nav__brand" href="#top">
          Nicolò Florean
        </a>
        <button
          type="button"
          className="nav__lang"
          onClick={() => setLanguage(language === "it" ? "en" : "it")}
          aria-label={copy.nav.languageToggle}
        >
          <span aria-current={language === "it"}>IT</span> / <span aria-current={language === "en"}>EN</span>
        </button>
      </div>
    </header>
  )
}

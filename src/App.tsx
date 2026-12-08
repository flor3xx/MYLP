import { Analytics } from "@vercel/analytics/react"
import { lazy, Suspense, useEffect, useState } from "react"
import { useLanguage } from "./app/language"
import { useCapabilities } from "./app/useCapabilities"
import { t } from "./data/translations"
import Contact from "./sections/Contact"
import Fallback from "./sections/Fallback"
import Method from "./sections/Method"
import Nav from "./sections/Nav"
import Sequence from "./sections/Sequence"

// three / R3F live only in this chunk (preloaded from index.html on the 3D path).
const Experience = lazy(() => import("./three/Experience"))

/** True right after the first paint: the 3D chunk starts as soon as the text is on screen. */
function usePainted() {
  const [painted, setPainted] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setPainted(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return painted
}

export default function App() {
  const language = useLanguage()
  const copy = t(language)
  const { mode } = useCapabilities()
  const painted = usePainted()

  useEffect(() => {
    document.documentElement.lang = language
    document.title = copy.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.meta.description)
  }, [language, copy.meta.title, copy.meta.description])

  return (
    <div className="app-shell" data-mode={mode}>
      <a className="skip-link" href="#contenuto">
        {copy.aria.skipToContent}
      </a>
      <Nav copy={copy} language={language} />
      <main id="contenuto">
        {mode === "full3d" ? (
          <Sequence copy={copy}>
            {painted && (
              <Suspense fallback={null}>
                <Experience />
              </Suspense>
            )}
          </Sequence>
        ) : (
          <Fallback copy={copy} />
        )}
        <Method copy={copy.method} />
        <Contact copy={copy} />
      </main>
      <Analytics />
    </div>
  )
}

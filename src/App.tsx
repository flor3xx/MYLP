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

// three / R3F / drei live only in this chunk.
const Experience = lazy(() => import("./three/Experience"))

/** True once the browser is idle after first paint, so the 3D chunk never competes with LCP. */
function useIdle() {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(() => setIdle(true), 300)
    return () => clearTimeout(id)
  }, [])
  return idle
}

export default function App() {
  const language = useLanguage()
  const copy = t(language)
  const { mode } = useCapabilities()
  const idle = useIdle()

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
            {idle && (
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

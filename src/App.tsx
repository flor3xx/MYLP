import { Analytics } from "@vercel/analytics/react"
import { lazy, Suspense, useEffect, useState } from "react"
import { useLanguage } from "./app/language"
import { useSectionProgress, useSmoothScroll } from "./app/scroll"
import { useCapabilities } from "./app/useCapabilities"
import { t } from "./data/translations"
import { useGyroTilt } from "./hooks/useGyroTilt"
import Contact from "./sections/Contact"
import Hero from "./sections/Hero"
import Method from "./sections/Method"
import Nav from "./sections/Nav"
import Projects from "./sections/Projects"
import Services from "./sections/Services"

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
  const { mode, reducedMotion } = useCapabilities()
  const idle = useIdle()
  const motion = useGyroTilt(mode === "full3d")

  useSmoothScroll(!reducedMotion)
  useSectionProgress(language)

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
      {mode === "full3d" && idle && (
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      )}
      <Nav copy={copy} language={language} />
      <main id="contenuto">
        <Hero copy={copy.hero} mode={mode} motion={motion} />
        <Services copy={copy.services} />
        <Projects copy={copy.projects} mode={mode} />
        <Method copy={copy.method} />
        <Contact copy={copy} />
      </main>
      <Analytics />
    </div>
  )
}

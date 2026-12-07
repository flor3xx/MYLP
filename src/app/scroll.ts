import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import { useEffect } from "react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

/**
 * Scroll progress per act, keyed by the element's `data-progress` value.
 * 0 = the element's top meets the viewport bottom, 1 = its bottom leaves the
 * viewport top, so a value strictly between 0 and 1 means "on screen".
 * Written by ScrollTrigger, read every frame inside useFrame (no React state).
 */
export const sectionProgress: Record<string, number> = {}

/** Creates one ScrollTrigger per `[data-progress]` element. Re-measures when `key` changes (e.g. language). */
export function useSectionProgress(key: unknown) {
  useGSAP(() => {
    for (const el of document.querySelectorAll<HTMLElement>("[data-progress]")) {
      const id = el.dataset.progress
      if (!id) continue
      const write = (self: ScrollTrigger) => {
        sectionProgress[id] = self.progress
      }
      ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: write, onRefresh: write })
    }
  })

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [key])
}

/** Lenis smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync. Off under reduced motion. */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const lenis = new Lenis({ autoRaf: false, anchors: true })
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [enabled])
}

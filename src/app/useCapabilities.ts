import { useState } from "react"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion"

export type RenderMode = "full3d" | "fallback"

type NavigatorHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

function detectWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"))
  } catch {
    return false
  }
}

// Only clearly weak devices skip the 3D: an ordinary 4-core phone must still get it.
function detectLowPower(): boolean {
  const nav = navigator as NavigatorHints
  return (
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 2)
  )
}

/**
 * What this device can afford. `mode` is `full3d` only with WebGL, no reduced
 * motion and no low-power hint; everything else gets stills and no canvas.
 */
export function useCapabilities() {
  const [hw] = useState(() => ({ webgl: detectWebgl(), lowPower: detectLowPower() }))
  const reducedMotion = usePrefersReducedMotion()
  // `?mode=full3d|fallback` forces a path for QA on any device.
  const forced = new URLSearchParams(location.search).get("mode")
  const auto: RenderMode = hw.webgl && !hw.lowPower && !reducedMotion ? "full3d" : "fallback"
  const mode: RenderMode = forced === "full3d" && hw.webgl ? "full3d" : forced === "fallback" ? "fallback" : auto
  return { ...hw, reducedMotion, mode }
}

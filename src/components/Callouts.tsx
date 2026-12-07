import type { CSSProperties } from "react"
import type { Callout } from "../data/translations"

/**
 * Anchor points (percent of the still) of the four phone layers in /media/hero-poster.webp,
 * read from the live 3D callouts when the still was captured.
 */
const HERO_ANCHORS = [
  { x: 99.5, y: 10.8 },
  { x: 95.3, y: 31.8 },
  { x: 94, y: 50.6 },
  { x: 61.6, y: 81.1 },
]

/** Fallback-mode callouts: the same dot, leader line and label as the live ones, laid out in CSS. */
export function StaticCallouts({ callouts }: { callouts: readonly Callout[] }) {
  return (
    <div className="still__callouts" aria-hidden="true">
      {callouts.map((callout, i) => {
        const { x, y } = HERO_ANCHORS[i] ?? HERO_ANCHORS[0]
        return (
          <span key={callout.name} className="still__callout" style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}>
            <span className="callout__dot" />
            <span className="callout__line" />
            <span className="callout__label">
              <span className="callout__name">{callout.name}</span>
              {callout.sub && <span className="callout__sub">{callout.sub}</span>}
            </span>
          </span>
        )
      })}
    </div>
  )
}

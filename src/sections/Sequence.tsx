import { useEffect, useRef, type ReactNode } from "react"
import { calloutEl, measureSequence, readProgress, sequence, writeBeats } from "../app/sequence"
import { BEAT_AT, type BeatId } from "../app/timeline"
import { MAILTO } from "../data/content"
import { PHONE } from "../data/copy/projects"
import type { Translation } from "../data/translations"

/** Registers a beat element so the scroll driver can fade it. */
const beat = (id: BeatId) => (el: HTMLElement | null) => {
  if (el) sequence.beats.set(id, el)
  else sequence.beats.delete(id)
}

/**
 * The pinned story: a tall container whose sticky stage holds the canvas (`children`) and
 * the overlay. All text is real DOM in reading order; scroll only changes its opacity.
 */
export default function Sequence({ copy, children }: { copy: Translation; children?: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  const { hero, services, projects } = copy
  const [book, rune] = projects.items

  useEffect(() => {
    const el = root.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      writeBeats(readProgress())
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    const measure = () => {
      measureSequence(el)
      onScroll()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", measure)
    }
  }, [copy])

  // A keyboard user tabbing onto a hidden link is scrolled to the point where it shows.
  const reveal = (id: BeatId) => () => {
    if (Math.abs(sequence.progress - BEAT_AT[id]) < 0.02) return
    window.scrollTo({ top: sequence.top + BEAT_AT[id] * sequence.length, behavior: "instant" })
  }

  return (
    <section id="top" ref={root} className="seq">
      <div className="seq__stage">
        <div className="seq__canvas">
          {/* The phone is on screen at once; the canvas fades in over it after its first frame. */}
          <img
            className="seq__still"
            ref={beat("still")}
            src={PHONE.assembled}
            alt=""
            width={720}
            height={900}
            fetchPriority="high"
            decoding="async"
          />
          {children}
        </div>

        <div className="seq__overlay">
          <div className="beat beat--hero is-on" ref={beat("hero")} onFocus={reveal("hero")}>
            <h1 className="h1">{hero.title}</h1>
            <div className="beat__foot">
              <p className="lead">{hero.lead}</p>
              <a className="btn" href={MAILTO}>
                {hero.contactCta}
              </a>
            </div>
          </div>

          <h2 className="sr-only">{services.title}</h2>
          {/* Each topic: a short label on the leader line (decorative) and its sentence in the bottom block. */}
          <div className="topics" aria-hidden="true">
            {services.items.map((item, i) => (
              <div
                key={item.title}
                className="callout"
                ref={(el) => {
                  sequence.topics[i] = el ? calloutEl(el) : undefined
                }}
              >
                <span className="callout__dot" />
                <span className="callout__line" />
                <span className="callout__label">
                  <span className="callout__name">{item.short}</span>
                </span>
              </div>
            ))}
          </div>
          {services.items.map((item, i) => (
            <div key={item.title} className="beat beat--topic" ref={beat(`topic${i}` as BeatId)}>
              <h3 className="sr-only">{item.title}</h3>
              <p className="lead">{item.copy}</p>
            </div>
          ))}

          <h2 className="beat beat--caption" ref={beat("caption")}>
            {projects.title}
          </h2>

          {[book, rune].map((project) => (
            <article
              key={project.slug}
              className="beat beat--project"
              ref={beat(project.slug as BeatId)}
              onFocus={reveal(project.slug as BeatId)}
              aria-labelledby={`${project.slug}-title`}
            >
              <h3 id={`${project.slug}-title`} className="h2">
                {project.title}
              </h3>
              <p className="lead">{project.tagline}</p>
              <p className="tech">
                <span className="sr-only">{projects.techLabel}: </span>
                {project.tech.join(", ")}
              </p>
              <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
                {project.cta}
              </a>
            </article>
          ))}

          <div className="rune-callouts" aria-hidden="true">
            {rune.callouts.map((c, i) => (
              <div
                key={c.name}
                className="callout"
                ref={(el) => {
                  sequence.rune[i] = el ? calloutEl(el) : undefined
                }}
              >
                <span className="callout__dot" />
                <span className="callout__line" />
                <span className="callout__label">
                  <span className="callout__name">{c.name}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

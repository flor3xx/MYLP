import type { RenderMode } from "../app/useCapabilities"
import { Poster } from "../components/Media"
import { Reveal } from "../components/Reveal"
import { MAILTO } from "../data/content"
import { HERO_MEDIA } from "../data/copy/projects"
import type { Translation } from "../data/translations"

type HeroProps = {
  copy: Translation["hero"]
  mode: RenderMode
  motion: { needsPermission: boolean; request: () => void }
}

export default function Hero({ copy, mode, motion }: HeroProps) {
  return (
    <section id="top" className="act act--hero" data-progress="top">
      <div className="container act__copy">
        <Reveal as="p" className="eyebrow">
          {copy.eyebrow}
        </Reveal>
        <Reveal as="h1" className="display" delay={70}>
          {copy.title}
        </Reveal>
        <Reveal as="p" className="lead" delay={140}>
          {copy.lead}
        </Reveal>
        <div className="actions">
          <a className="button" href={MAILTO}>
            {copy.contactCta}
          </a>
          <a className="link" href="#progetti">
            {copy.moreCta}
          </a>
          {motion.needsPermission && (
            <button type="button" className="button button--quiet" onClick={motion.request}>
              {copy.motionCta}
            </button>
          )}
        </div>
      </div>
      {mode === "fallback" && (
        <div className="act__media">
          <Poster src={HERO_MEDIA.poster} eager />
        </div>
      )}
    </section>
  )
}

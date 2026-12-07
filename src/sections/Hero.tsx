import type { RenderMode } from "../app/useCapabilities"
import { StaticCallouts } from "../components/Callouts"
import { MAILTO } from "../data/content"
import { HERO_MEDIA } from "../data/copy/projects"
import type { Translation } from "../data/translations"

export default function Hero({ copy, mode }: { copy: Translation["hero"]; mode: RenderMode }) {
  return (
    <section id="top" className="hero">
      <div className="wrap hero__grid">
        <h1 className="h1">{copy.title}</h1>
        <div className="slot slot--hero" data-slot="hero">
          {mode === "fallback" && (
            <div className="still">
              <div className="still__frame">
                <img src={HERO_MEDIA.poster} alt="" width={434} height={602} fetchPriority="high" />
                <StaticCallouts callouts={copy.callouts} />
              </div>
            </div>
          )}
        </div>
        <p className="lead">{copy.lead}</p>
        <div className="actions">
          <a className="btn" href={MAILTO}>
            {copy.contactCta}
          </a>
          <a className="text-link" href="#progetti">
            {copy.moreCta}
          </a>
        </div>
      </div>
    </section>
  )
}

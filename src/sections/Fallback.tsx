import { MAILTO } from "../data/content"
import { PHONE } from "../data/copy/projects"
import type { Translation } from "../data/translations"

/** Reduced motion, no WebGL or a weak device: the same story as a plain page with stills of the 3D. */
export default function Fallback({ copy }: { copy: Translation }) {
  const { hero, services, projects } = copy
  return (
    <>
      <section id="top" className="hero-still">
        <div className="wrap">
          <h1 className="h1">{hero.title}</h1>
          <img className="shot" src={PHONE.lit} alt={hero.phoneAlt} width={720} height={900} fetchPriority="high" />
          <div className="stack">
            <p className="lead">{hero.lead}</p>
            <a className="btn" href={MAILTO}>
              {hero.contactCta}
            </a>
          </div>
        </div>
      </section>

      <section className="act" aria-labelledby="cosa-faccio-title">
        <div className="wrap inside">
          <h2 id="cosa-faccio-title" className="h2">
            {services.title}
          </h2>
          <img
            className="inside__shot"
            src={PHONE.exploded}
            alt={hero.explodedAlt}
            width={720}
            height={900}
            loading="lazy"
          />
          <ul className="list">
            {services.items.map((item) => (
              <li key={item.title}>
                <h3 className="h3">{item.title}</h3>
                <p>{item.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="act" aria-labelledby="progetti-title">
        <div className="wrap">
          <h2 id="progetti-title" className="h2">
            {projects.title}
          </h2>
          {projects.items.map((project) => (
            <article key={project.slug} className="project-still" aria-labelledby={`${project.slug}-title`}>
              <img className="shot" src={project.still} alt="" width={720} height={900} loading="lazy" />
              <div className="stack">
                <h3 id={`${project.slug}-title`} className="h2">
                  {project.title}
                </h3>
                <p className="lead">{project.tagline}</p>
                {project.roles.length > 0 && <p className="roles">{project.roles.join(", ")}</p>}
                <p className="tech">
                  <span className="sr-only">{projects.techLabel}: </span>
                  {project.tech.join(", ")}
                </p>
                <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

import type { RenderMode } from "../app/useCapabilities"
import { Poster, ProjectVideo } from "../components/Media"
import { Reveal } from "../components/Reveal"
import type { Translation } from "../data/translations"

export default function Projects({ copy, mode }: { copy: Translation["projects"]; mode: RenderMode }) {
  return (
    <section id="progetti" className="act" data-progress="progetti">
      <div className="container">
        <p className="eyebrow">{copy.eyebrow}</p>
        <Reveal as="h2" className="title">
          {copy.title}
        </Reveal>
      </div>
      {copy.items.map((project) => (
        <article key={project.slug} className="project" data-progress={project.slug} aria-labelledby={`${project.slug}-title`}>
          <div className="container project__inner">
            <div className="act__copy">
              <Reveal as="h3" className="title">
                <span id={`${project.slug}-title`}>{project.title}</span>
              </Reveal>
              <p className="lead">{project.tagline}</p>
              <p>{project.description}</p>
              <dl className="meta">
                <dt>{copy.roleLabel}</dt>
                <dd>{project.role}</dd>
                {project.tech.length > 0 && (
                  <>
                    <dt>{copy.techLabel}</dt>
                    <dd>{project.tech.join(" · ")}</dd>
                  </>
                )}
              </dl>
              <a className="button" href={project.url} target="_blank" rel="noopener noreferrer">
                {project.cta} {project.title}
              </a>
            </div>
            <div className="act__media">
              {mode === "full3d" ? (
                <ProjectVideo media={project.media} label={project.title} />
              ) : (
                <Poster src={project.media.poster} />
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}

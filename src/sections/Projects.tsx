import type { RenderMode } from "../app/useCapabilities"
import { Poster, ProjectVideo } from "../components/Media"
import type { Translation } from "../data/translations"

export default function Projects({ copy, mode }: { copy: Translation["projects"]; mode: RenderMode }) {
  return (
    <section id="progetti" aria-labelledby="progetti-title">
      <h2 id="progetti-title" className="sr-only">
        {copy.title}
      </h2>
      {copy.items.map((project) => (
        <article key={project.slug} className="act project" aria-labelledby={`${project.slug}-title`}>
          <div className="wrap project__grid">
            <header className="project__head">
              <h3 id={`${project.slug}-title`} className="h2">
                {project.title}
              </h3>
              <p>{project.tagline}</p>
            </header>
            <div className="slot slot--project" data-slot={project.slug} />
            <div className="project__body">
              <div className="device">
                {mode === "full3d" ? (
                  <ProjectVideo media={project.media} label={project.title} />
                ) : (
                  <Poster src={project.media.poster} label={project.title} />
                )}
              </div>
              <div className="project__text">
                <p>{project.description}</p>
                <p className="tech">
                  <span className="sr-only">{copy.techLabel}: </span>
                  {project.tech.join(", ")}
                </p>
                <a className="btn" href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.cta}
                </a>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}

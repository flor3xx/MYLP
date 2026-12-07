import { Reveal } from "../components/Reveal"
import type { Translation } from "../data/translations"

export default function Method({ copy }: { copy: Translation["method"] }) {
  return (
    <section id="metodo" className="act" data-progress="metodo">
      <div className="container">
        <p className="eyebrow">{copy.eyebrow}</p>
        <Reveal as="h2" className="title">
          {copy.title}
        </Reveal>
        <ol className="grid">
          {copy.steps.map((step, i) => (
            <Reveal as="li" key={step.title} className="card" delay={i * 70}>
              <p className="meta">{String(i + 1).padStart(2, "0")}</p>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

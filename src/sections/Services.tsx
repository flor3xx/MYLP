import { Reveal } from "../components/Reveal"
import type { Translation } from "../data/translations"

export default function Services({ copy }: { copy: Translation["services"] }) {
  return (
    <section id="cosa-faccio" className="act" data-progress="cosa-faccio">
      <div className="container">
        <p className="eyebrow">{copy.eyebrow}</p>
        <Reveal as="h2" className="title">
          {copy.title}
        </Reveal>
        <p className="lead">{copy.lead}</p>
        <ul className="grid">
          {copy.items.map((item, i) => (
            <Reveal as="li" key={item.name} className="card" delay={i * 70}>
              <h3>{item.name}</h3>
              <p>{item.copy}</p>
              <p className="meta">{item.tags}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

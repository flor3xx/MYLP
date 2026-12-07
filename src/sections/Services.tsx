import type { Translation } from "../data/translations"

export default function Services({ copy }: { copy: Translation["services"] }) {
  return (
    <section id="cosa-faccio" className="act services">
      <div className="wrap services__grid">
        <h2 className="h2">{copy.title}</h2>
        <div className="slot slot--services" data-slot="services" />
        <ol className="layers">
          {copy.items.map((item) => (
            <li key={item.name}>
              <h3 className="h3">{item.name}</h3>
              <p>{item.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

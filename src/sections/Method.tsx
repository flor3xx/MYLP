import type { Translation } from "../data/translations"

export default function Method({ copy }: { copy: Translation["method"] }) {
  return (
    <section id="metodo" className="act method" aria-labelledby="metodo-title">
      <div className="wrap">
        <h2 id="metodo-title" className="h2">
          {copy.title}
        </h2>
        <p className="lead">{copy.lead}</p>
        <ol className="steps">
          {copy.steps.map((step, i) => (
            <li key={step.title}>
              <span className="steps__n" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="h3">{step.title}</h3>
              <p>{step.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

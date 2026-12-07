import { Reveal } from "../components/Reveal"
import { CONTACTS, MAILTO } from "../data/content"
import type { Translation } from "../data/translations"

const YEAR = new Date().getFullYear()

export default function Contact({ copy }: { copy: Translation }) {
  const { contact, footer } = copy
  return (
    <section id="contatti" className="act" data-progress="contatti">
      <div className="container">
        <p className="eyebrow">{contact.eyebrow}</p>
        <Reveal as="h2" className="title">
          {contact.title}
        </Reveal>
        <p className="lead">{contact.lead}</p>
        <div className="actions">
          <a className="button" href={MAILTO}>
            {contact.emailCta}
          </a>
          <a className="button button--quiet" href={CONTACTS.instagramUrl} target="_blank" rel="noopener noreferrer">
            {contact.instagramCta}
          </a>
          <a className="button button--quiet" href={CONTACTS.githubUrl} target="_blank" rel="noopener noreferrer">
            {contact.githubCta}
          </a>
        </div>
      </div>
      <footer className="container foot">
        <span>{footer.copyright.replace("{year}", String(YEAR))}</span>
        <span>{footer.credit}</span>
      </footer>
    </section>
  )
}

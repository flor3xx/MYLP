import { CONTACTS, MAILTO } from "../data/content"
import type { Translation } from "../data/translations"

const YEAR = new Date().getFullYear()

export default function Contact({ copy }: { copy: Translation }) {
  const { contact, footer } = copy
  return (
    <section id="contatti" className="contact" aria-label={contact.title}>
      <div className="wrap">
        <div className="contact__inner">
          <p className="lead">{contact.lead}</p>
          <p className="email">
            <a href={MAILTO}>{CONTACTS.email}</a>
          </p>
          <div className="contact__actions">
            <a className="btn" href={MAILTO}>
              {contact.emailCta}
            </a>
            <div className="contact__links">
              <a className="text-link" href={CONTACTS.instagramUrl} target="_blank" rel="noopener noreferrer">
                {contact.instagramCta}
              </a>
              <a className="text-link" href={CONTACTS.githubUrl} target="_blank" rel="noopener noreferrer">
                {contact.githubCta}
              </a>
            </div>
          </div>
        </div>
      </div>
      <footer className="wrap foot">{footer.copyright.replace("{year}", String(YEAR))}</footer>
    </section>
  )
}

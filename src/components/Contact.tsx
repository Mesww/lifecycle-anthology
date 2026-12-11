import { site } from '../data/site'

export function Contact(): React.JSX.Element {
  return (
    <section aria-labelledby="contact-heading" className="section py-20 md:py-28" data-reveal="section" id="contact">
      <div className="rounded-3xl bg-ink px-7 py-12 text-page sm:px-12 sm:py-16">
        <h2 className="section-heading max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl" id="contact-heading">{site.sections.contact.heading}</h2>
        <p className="mt-5 max-w-xl leading-7 text-page/75">{site.sections.contact.description}</p>
        <a className="contact-email mt-8 inline-block text-2xl font-semibold underline decoration-accent underline-offset-8 sm:text-4xl" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        <ul aria-label={site.labels.profiles} className="contact-links mt-8 flex flex-wrap gap-5 text-sm">
          {site.contact.profiles.map((profile) => <li key={profile.label}><a className="underline decoration-page/40 underline-offset-4 hover:decoration-page focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent" href={profile.href} rel="noreferrer" target="_blank">{profile.label}<span aria-hidden="true"> ↗</span></a></li>)}
        </ul>
      </div>
    </section>
  )
}

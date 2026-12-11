import type { CSSProperties } from 'react'
import { site } from '../data/site'

interface RevealStyle extends CSSProperties {
  '--reveal-delay': string
}

export function Skills(): React.JSX.Element {
  return (
    <section aria-labelledby="skills-heading" className="section py-20 md:py-28" data-reveal="section" id="skills">
      <div className="mb-10 max-w-2xl">
        <h2 className="section-heading text-3xl font-semibold tracking-tight sm:text-4xl" id="skills-heading">{site.sections.skills.heading}</h2>
        <p className="mt-4 leading-7 text-muted">{site.sections.skills.description}</p>
      </div>
      <div className="skills-grid grid gap-5 md:grid-cols-3">
        {site.skills.map((group, index) => {
          const style: RevealStyle = { '--reveal-delay': `${index * 0.1}s` }
          return <article className="skill-group rounded-2xl border border-ink/10 bg-card p-6" data-reveal="skill" key={group.id} style={style}>
            <h3 className="mb-5 text-lg font-semibold">{group.label}</h3>
            <ul className="skill-list grid gap-3 text-ink">
              {group.technologies.map((technology) => <li className="chip" key={technology}>{technology}</li>)}
            </ul>
          </article>
        })}
      </div>
    </section>
  )
}

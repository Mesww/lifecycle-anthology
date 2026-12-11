import { site } from "../data/site";
import { StatusCard } from "./StatusCard";

export function Hero(): React.JSX.Element {
  return (
    <section
      aria-labelledby="hero-heading"
      className="hero grid items-center gap-12 py-20 md:grid-cols-[1.2fr_.8fr] md:py-28"
    >
      <div className="hero-copy">
        <p className="mb-5 text-sm font-semibold uppercase tracking-[.18em] text-accent">
          {site.hero.eyebrow}
        </p>
        <h1
          className="hero-heading max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl"
          id="hero-heading"
        >
          {site.hero.heading}
        </h1>
        <p className="hero-description mt-6 max-w-2xl text-lg leading-8 text-muted">
          {site.hero.description}
        </p>
        <div className="hero-actions mt-8 flex flex-wrap gap-3">
          <a
            className="button-primary inline-flex items-center rounded-full bg-ink px-6 py-3 font-semibold text-page focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent"
            href="#work"
          >
            {site.hero.primary}
            <span aria-hidden="true" className="ml-2">
              ↗
            </span>
          </a>
          <a
            className="button-secondary inline-flex items-center rounded-full border border-ink/20 px-6 py-3 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent"
            href={`mailto:${site.contact.email}`}
          >
            {site.hero.secondary}
          </a>
        </div>
      </div>
      <StatusCard />
    </section>
  );
}

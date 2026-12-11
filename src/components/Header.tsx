import { site } from '../data/site'
import { ThemeToggle } from './ThemeToggle'

export function Header(): React.JSX.Element {
  return (
    <header className="site-header flex items-center justify-between gap-6 border-b border-ink/10 py-5">
      <a className="brand font-semibold tracking-tight" href="#top">{site.identity}</a>
      <div className="flex items-center gap-5">
        <nav aria-label={site.labels.mainNavigation} className="site-nav flex flex-wrap items-center gap-5 text-sm">
          {site.navigation.map((item) => <a className="transition-colors hover:text-accent" href={item.href} key={item.href}>{item.label}</a>)}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}

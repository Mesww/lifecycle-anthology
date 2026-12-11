import { site } from '../data/site'

export function Footer(): React.JSX.Element {
  return <footer className="site-footer border-t border-ink/10 py-7 text-sm text-muted">{site.footer}</footer>
}

import { site } from '../data/site'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle(): React.JSX.Element {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      aria-label={site.labels.theme}
      aria-pressed={dark}
      className="theme-toggle rounded-full border border-ink/15 px-3 py-2 text-sm font-medium transition-colors hover:bg-ink/5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent"
      onClick={(event) => toggleTheme(event.currentTarget)}
      type="button"
    >
      <span aria-hidden="true">{dark ? '☾' : '☼'}</span>
    </button>
  )
}

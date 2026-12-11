# Portfolio reference examples

Version 1.0 · READY

These examples illustrate the shared contracts with small TypeScript or CSS excerpts. Data names and surrounding components are illustrative.

## Native disclosure · CP-001

```tsx
interface ExampleProps {
  title: string
  linkText: string
  href: string
}

function ExampleDisclosure({ title, linkText, href }: ExampleProps) {
  return (
    <details open>
      <summary>
        {title}
        <span aria-hidden="true" className="project-marker" />
      </summary>
      <p><a href={href}>{linkText}</a></p>
    </details>
  )
}
```

The disclosure starts expanded. Pointer or keyboard activation changes its native state. Copy arrives as props from typed data. The marker has no accessible text.

## CSS token and reveal contract · FT-001, FN-001

```css
:root {
  --bg: #fbf1c7;
}
@theme inline {
  --color-page: var(--bg);
}
html.js.reveal-ready [data-reveal]:not(.in):not(:focus-within) {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  html.js.reveal-ready [data-reveal]:not(.in):not(:focus-within) {
    opacity: 1;
  }
}
```

A `bg-page` utility follows the active page token. The reveal rule activates after client setup. Its reduced-motion override and focus selector keep content visible in the respective cases.

## Stable hydration and CSS custom properties · CP-001, FN-002

```tsx
import type { CSSProperties } from 'react'

interface ProgressStyle extends CSSProperties {
  '--progress': number
}

function ExampleProgress({ progress }: { progress: number }) {
  const style: ProgressStyle = { '--progress': progress }
  return <div aria-hidden="true" className="scroll-progress" style={style} />
}
```

The prop is 0 on the server and first client render. After hydration it can be 0.5, producing a strip scaled to half its normal width. Spotlight position and reveal delay may use similar typed custom-property values.

## Theme detection and state adjustment · FN-003

```text
effectiveTheme = explicitValidatedTheme OR currentSystemTheme OR light
requestedTheme = opposite(effectiveTheme)
update = set HTML theme; update local hook state; try storage write
if transitions supported and motion allowed:
    center = bounding button rectangle center
    radius = max(distance to each viewport corner)
    assign circle variables and transition class
    start transition with update callback
    clean up shared circle state on completion
else:
    update immediately
```

A dark system with no explicit choice shows the dark palette. A toggle applies an explicit light choice. If storage is unavailable, the document still uses that choice for the current page.

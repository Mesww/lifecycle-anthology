# Interaction function contracts

Version 1.0 · READY

The interaction developer owns these functions. File paths and caller relationships are in [FT-002](FT-002-interaction.md). Relevant usage patterns are in [the reference examples](examples/portfolio-patterns.md). Required cases are in [TC-001](TC-001-validation.md).

## FN-001 · Visibility reveal

`src/hooks/useReveal.ts` exports `useReveal(): void`.

App invokes the hook once. The hook discovers `[data-reveal]` targets once after render, and starts an IntersectionObserver when available and motion preference permits. After successful setup, the hook applies `reveal-ready` to `document.documentElement`. The browser entry provides `js`. On first intersecting notification for a target, add class `in` and unobserve it. Use an entry threshold that also works for long sections on a 360px layout (a small threshold such as 0.08). Elements already within the first viewport may be marked `in` before enabling hiding to prevent a hydration flash. Pending targets must remain keyboard operable. When focus enters a pending reveal target, either reveal it immediately or make its visual state visible via `:focus-within`.

Respond to changes in `prefers-reduced-motion: reduce`, directly or through the CSS and observer lifecycle. Remove opt-in and disconnect observers on teardown. Once-revealed elements remain revealed. No observer, observer setup failure, or reduced motion leaves content visible. Prefer a small threshold without a restrictive root margin for near-end elements.

When an initially pending project row first overlaps the observer root beyond the configured threshold, its class becomes `project-item in` and subsequent scroll reversals leave it visible.

## FN-002 · Scroll progress

`src/hooks/useScrollProgress.ts` exports `useScrollProgress(): number`. Server and first client render return 0. On client mount and on scroll or resize, schedule a single pending `requestAnimationFrame`. Use the scrolling element and viewport to evaluate this ratio, clamp to 0–1, and update the value. Listen to scroll passively. Refresh after content changes that affect document height, including native project toggles, via a resize observer of content or an equivalent event. Dispose listeners/observers and cancel a pending frame at teardown.

```text
maximum = scrollHeight - viewportHeight
progress = maximum > 0 ? clamp(scrollTop / maximum, 0, 1) : 0
```

A page height of 2200px, an 800px viewport and 700px scroll offset yields 0.5. A short page yields 0. Rubber-band scroll is clamped. The hook reports the current position on mount.

## FN-003 · Theme choice and View Transition

`src/hooks/useTheme.ts` exports the following interface.

```ts
export type Theme = 'light' | 'dark'

export interface ThemeControls {
  theme: Theme | null
  toggleTheme: (control: HTMLButtonElement) => void
}

export function useTheme(): ThemeControls
```

Initial hook state is `null` both server-side and during the first client render. After mount the hook resolves the effective theme from a valid `html[data-theme]`, otherwise the current `matchMedia('(prefers-color-scheme: dark)')` result, with light as media query fallback. System preference changes update hook state while no explicit choice is set. An explicit choice persists across system appearance changes. Any `localStorage` read or write, including the global accessor, belongs inside `try/catch`. If a write throws, the explicit root attribute and state still update for the current page.

On toggle, compute the opposite effective theme and apply the attribute, state and persistence in one update. Without `document.startViewTransition`, or with reduced motion, act immediately. Otherwise use the button center in viewport coordinates. Radius equals the largest Euclidean distance from that center to the four viewport corners, including optional pixel padding. Set CSS values `--theme-x`, `--theme-y`, and `--theme-radius` as px lengths and add root class `theme-transitioning` before starting a transition. Change the theme in the transition update callback. The CSS uses 700ms for the new snapshot radius animation.

Only one theme transition should own the shared CSS state at a time. Additional activations during the brief effect may be coalesced. If the capability throws or the transition rejects without applying the requested update, apply the theme directly. Release any transition lock and clean up its class and properties, including on failures. Handle asynchronous rejections from the transition. Support a normal React keyboard-activated button by using its bounding box regardless of pointer coordinates.

When no theme is saved, a dark system initially reports `dark` and no explicit attribute. Activating the toggle changes the attribute to `light` and saves `light` if permitted. At viewport 800×600 and button center (700, 45), radius is at least `Math.hypot(700, 555)`.

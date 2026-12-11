import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'

export interface ThemeControls {
  theme: Theme | null
  toggleTheme: (control: HTMLButtonElement) => void
}

const isTheme = (value: string | undefined): value is Theme => value === 'light' || value === 'dark'

function systemTheme(): Theme {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem('lifecycle-theme', theme)
  } catch {
    // The in-page theme still applies when storage is unavailable.
  }
}

export function useTheme(): ThemeControls {
  const [theme, setTheme] = useState<Theme | null>(null)
  const explicitChoice = useRef(false)
  const transitionActive = useRef(false)

  useEffect(() => {
    const root = document.documentElement
    let preference: MediaQueryList | undefined
    try {
      preference = window.matchMedia('(prefers-color-scheme: dark)')
    } catch {
      // A missing or unavailable media query defaults to the light palette.
    }
    const savedTheme = root.dataset.theme
    explicitChoice.current = isTheme(savedTheme)
    setTheme(isTheme(savedTheme) ? savedTheme : (preference?.matches ? 'dark' : 'light'))

    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (!explicitChoice.current) setTheme(event.matches ? 'dark' : 'light')
    }
    preference?.addEventListener('change', onPreferenceChange)
    return () => preference?.removeEventListener('change', onPreferenceChange)
  }, [])

  const toggleTheme = useCallback((control: HTMLButtonElement) => {
    if (transitionActive.current) return
    const root = document.documentElement
    const current: Theme = isTheme(root.dataset.theme) ? root.dataset.theme : (theme ?? systemTheme())
    const requested: Theme = current === 'dark' ? 'light' : 'dark'

    const applyTheme = () => {
      root.dataset.theme = requested
      explicitChoice.current = true
      persistTheme(requested)
      setTheme(requested)
    }

    let startTransition: typeof document.startViewTransition | undefined
    try {
      startTransition = document.startViewTransition
    } catch {
      // Treat inaccessible View Transition support like an unsupported engine.
    }
    if (!startTransition || prefersReducedMotion()) {
      applyTheme()
      return
    }

    const rect = control.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const width = window.innerWidth
    const height = window.innerHeight
    const radius = Math.max(
      Math.hypot(x, y),
      Math.hypot(width - x, y),
      Math.hypot(x, height - y),
      Math.hypot(width - x, height - y),
    ) + 2

    root.style.setProperty('--theme-x', `${x}px`)
    root.style.setProperty('--theme-y', `${y}px`)
    root.style.setProperty('--theme-radius', `${radius}px`)
    root.classList.add('theme-transitioning')
    transitionActive.current = true
    let applied = false
    let settled = false
    const applyFallback = () => {
      if (settled || applied) return
      applyTheme()
      applied = true
    }
    const cleanUp = () => {
      if (settled) return
      settled = true
      root.classList.remove('theme-transitioning')
      root.style.removeProperty('--theme-x')
      root.style.removeProperty('--theme-y')
      root.style.removeProperty('--theme-radius')
      transitionActive.current = false
    }

    try {
      const transition = startTransition.call(document, () => {
        flushSync(() => applyTheme())
        applied = true
      })
      // A skipped transition may reject `ready` even when the theme update succeeds.
      void transition.ready.catch(() => undefined)
      void transition.updateCallbackDone.catch(() => {
        // Keep ownership of the shared CSS state until `finished` settles.
        applyFallback()
      })
      void transition.finished.then(
        () => {
          applyFallback()
          cleanUp()
        },
        () => {
          applyFallback()
          cleanUp()
        },
      )
    } catch {
      applyFallback()
      cleanUp()
    }
  }, [theme])

  return { theme, toggleTheme }
}

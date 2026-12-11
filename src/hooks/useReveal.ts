import { useEffect } from 'react'

export function useReveal(): void {
  useEffect(() => {
    const root = document.documentElement
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | undefined
    let disposed = false

    const stop = () => {
      observer?.disconnect()
      observer = undefined
      root.classList.remove('reveal-ready')
    }

    const start = () => {
      stop()
      if (preference.matches || !('IntersectionObserver' in window)) return

      try {
        const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        for (const target of targets) {
          const rect = target.getBoundingClientRect()
          if (rect.bottom > 0 && rect.right > 0 && rect.top < viewportHeight && rect.left < viewportWidth) {
            target.classList.add('in')
          }
        }

        observer = new IntersectionObserver(
          (entries, activeObserver) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add('in')
                activeObserver.unobserve(entry.target)
              }
            }
          },
          { threshold: 0.08 },
        )

        for (const target of targets) {
          if (!target.classList.contains('in')) observer.observe(target)
        }
        if (!disposed) root.classList.add('reveal-ready')
      } catch {
        stop()
      }
    }

    const onPreferenceChange = () => {
      if (preference.matches) stop()
      else start()
    }

    preference.addEventListener('change', onPreferenceChange)
    start()

    return () => {
      disposed = true
      preference.removeEventListener('change', onPreferenceChange)
      stop()
    }
  }, [])
}

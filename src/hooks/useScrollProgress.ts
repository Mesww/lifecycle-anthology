import { useEffect, useState } from 'react'

export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const scrollingElement = document.scrollingElement
      if (!scrollingElement) {
        setProgress(0)
        return
      }

      const maximum = scrollingElement.scrollHeight - window.innerHeight
      const scrollTop = scrollingElement.scrollTop
      const next = maximum <= 0 || scrollTop <= 0
        ? 0
        : maximum - scrollTop < 1
          ? 1
          : Math.min(1, Math.max(0, scrollTop / maximum))
      setProgress(next)
    }
    const scheduleUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    document.addEventListener('toggle', scheduleUpdate, true)
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(scheduleUpdate)
    if (resizeObserver) {
      resizeObserver.observe(document.documentElement)
      if (document.body) resizeObserver.observe(document.body)
    }
    scheduleUpdate()

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      document.removeEventListener('toggle', scheduleUpdate, true)
      resizeObserver?.disconnect()
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [])

  return progress
}

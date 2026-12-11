import type { PointerEvent } from 'react'
import { site } from '../data/site'

export function StatusCard(): React.JSX.Element {
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
    event.currentTarget.dataset.spotlight = 'true'
  }
  const clearSpotlight = (event: PointerEvent<HTMLElement>) => {
    delete event.currentTarget.dataset.spotlight
  }

  return (
    <aside
      aria-labelledby="status-heading"
      className="status-card relative overflow-hidden rounded-3xl border border-ink/10 bg-card p-7 shadow-sm sm:p-9"
      onPointerCancel={clearSpotlight}
      onPointerLeave={clearSpotlight}
      onPointerMove={onPointerMove}
    >
      <h2 className="mb-6 text-xl font-semibold" id="status-heading">
        {site.labels.statusHeading}
      </h2>
      <dl className="status-grid grid gap-5">
        {site.status.map(({ term, description }) => (
          <div
            className="grid grid-cols-[6rem_1fr] gap-3 border-b border-ink/10 pb-4 last:border-0 last:pb-0"
            key={term}
          >
            <dt className="text-sm text-ink">{term}</dt>
            <dd className="font-medium">{description}</dd>
          </div>
        ))}
      </dl>
      {/* <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 text-[10rem] leading-none text-accent/10"
      >
        ✳
      </span> */}
    </aside>
  );
}

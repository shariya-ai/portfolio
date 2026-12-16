import type { ReactNode } from 'react'

interface Props {
  id: string
  title?: string
  /** Which gutter the current runs down on wide screens. */
  side?: 'left' | 'right'
  /** Full-bleed scene: no padding, and the children render their own heading. */
  bare?: boolean
  children: ReactNode
}

export const gutters = 'mx-auto max-w-7xl pr-6 pl-14 md:px-28'

export function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={`${id}-title`} className="text-[clamp(2.4rem,6vw,4.5rem)] font-semibold">
      {children}
    </h2>
  )
}

export function Section({ id, title, side = 'left', bare = false, children }: Props) {
  return (
    <section id={id} tabIndex={-1} data-section aria-labelledby={`${id}-title`} className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl">
        <span
          data-node
          className={`node top-39 left-6 md:top-49 ${side === 'right' ? 'md:right-12 md:left-auto' : 'md:left-12'}`}
        />
      </div>
      <div className={`section-body ${bare ? '' : `${gutters} min-h-svh py-32 md:py-40`}`}>
        {title && (
          <div className="mb-14">
            <SectionTitle id={id}>{title}</SectionTitle>
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

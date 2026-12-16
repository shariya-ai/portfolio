import type { ReactNode } from 'react'

interface Props {
  id: string
  title?: string
  /** Which gutter the current runs down on wide screens. */
  side?: 'left' | 'right'
  children: ReactNode
}

export function Section({ id, title, side = 'left', children }: Props) {
  return (
    <section
      id={id}
      tabIndex={-1}
      data-section
      aria-labelledby={`${id}-title`}
      className="relative mx-auto min-h-svh max-w-7xl py-32 pr-6 pl-14 md:px-28 md:py-40"
    >
      <span
        data-node
        aria-hidden
        className={`node top-39 left-6 md:top-49 ${side === 'right' ? 'md:right-12 md:left-auto' : 'md:left-12'}`}
      />
      <div className="section-body">
        {title && (
          <h2 id={`${id}-title`} className="mb-14 text-[clamp(2.4rem,6vw,4.5rem)] font-semibold">
            {title}
          </h2>
        )}
        {children}
      </div>
    </section>
  )
}

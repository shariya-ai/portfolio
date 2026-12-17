import type { ReactNode } from 'react'

interface Props {
  /** Which side the card takes; the 3D subject gets the other one. */
  card: 'left' | 'right' | 'low'
  look?: 'note' | 'tag' | 'ticket' | 'letter' | 'bare'
  id?: string
  children: ReactNode
}

/** One place on the journey: the page holds still here while the visitor reads. */
export function Stop({ card, look = 'note', id, children }: Props) {
  return (
    <div data-stop id={id} tabIndex={id ? -1 : undefined} className="stop">
      <div className={`stop-pin stop-${card}`}>
        <div data-card className={look === 'bare' ? 'bare' : `card card-${look}`}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} data-section tabIndex={-1} aria-label={label}>
      {children}
    </section>
  )
}

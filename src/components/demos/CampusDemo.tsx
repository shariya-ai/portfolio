import gsap from 'gsap'
import { Cloud, FileSpreadsheet, FileText, Presentation, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { prefersReduced, useReducedMotion } from '../../lib/media'
import { sound } from '../../lib/sound'
import { useInView } from '../../lib/useInView'

const FILES = [
  { name: 'Lecture notes', icon: FileText },
  { name: 'Slides', icon: Presentation },
  { name: 'Past papers', icon: FileText },
  { name: 'Lab data', icon: FileSpreadsheet },
  { name: 'Study guide', icon: FileText },
  { name: 'Reading list', icon: FileText },
]

/** Files lift off a student's desk and fly into the shared hub. */
export default function CampusDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const hub = useRef<HTMLDivElement>(null)
  const [shared, setShared] = useState<number[]>([])
  const flying = useRef(new Set<number>())
  const touched = useRef(false)
  const inView = useInView(ref, '-30% 0px')
  const reduced = useReducedMotion()

  const land = (i: number) => {
    flying.current.delete(i)
    setShared((s) => (s.includes(i) ? s : [...s, i]))
    if (!prefersReduced()) gsap.fromTo(hub.current, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    sound.powerUp()
  }

  const send = (i: number) => {
    if (flying.current.has(i) || shared.includes(i)) return
    flying.current.add(i)
    const card = ref.current!.querySelector<HTMLElement>(`[data-file="${i}"]`)
    if (!card || prefersReduced()) return land(i)
    const a = card.getBoundingClientRect()
    const b = hub.current!.getBoundingClientRect()
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    gsap
      .timeline({ onComplete: () => land(i) })
      .to(card, { x: dx, duration: 0.75, ease: 'power1.in' }, 0)
      .to(card, { y: dy, duration: 0.75, ease: 'back.in(1.8)' }, 0)
      .to(card, { scale: 0.2, rotate: 24, duration: 0.75, ease: 'power2.in' }, 0)
      .to(card, { opacity: 0, duration: 0.12 }, 0.66)
  }

  // Show the idea once with the first two files, then leave it to the visitor.
  const sendRef = useRef(send)
  useEffect(() => {
    sendRef.current = send
  })
  useEffect(() => {
    if (!inView || reduced || touched.current) return
    touched.current = true
    const timers = [0, 1].map((i) => setTimeout(() => sendRef.current(i), 500 + i * 350))
    return () => timers.forEach(clearTimeout)
  }, [inView, reduced])

  const reset = () => {
    setShared([])
    flying.current.clear()
    gsap.set(ref.current!.querySelectorAll('[data-file]'), { clearProps: 'all' })
  }

  return (
    <div ref={ref} className="flex h-full flex-col justify-between gap-8">
      <div className="grid flex-1 place-items-center">
        <div ref={hub} className="hub relative grid size-44 place-items-center rounded-full text-center">
          <div>
            <Cloud size={34} aria-hidden className="mx-auto text-violet-text" />
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
              {shared.length}/{FILES.length}
            </p>
            <p className="text-sm text-muted">in the hub</p>
          </div>
        </div>
      </div>
      <div>
        <div className="mb-4 flex min-h-11 items-center justify-between">
          <p className="text-muted" aria-live="polite">
            {shared.length === FILES.length ? 'Everything is shared.' : 'Pick a file to share it.'}
          </p>
          {shared.length > 0 && (
            <button type="button" onClick={reset} className="flex min-h-11 items-center gap-2 px-2 text-muted hover:text-fg">
              <RotateCcw size={16} aria-hidden />
              Start over
            </button>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FILES.map(({ name, icon: Icon }, i) => (
            <li key={name} className="rounded-2xl border border-dashed border-edge">
              <button
                type="button"
                data-file={i}
                disabled={shared.includes(i)}
                onClick={() => send(i)}
                className="relative z-10 flex min-h-14 w-full items-center gap-3 rounded-2xl border border-edge bg-(--clay) px-4 text-left font-medium disabled:invisible"
              >
                <Icon size={18} aria-hidden className="shrink-0 text-violet-text" />
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

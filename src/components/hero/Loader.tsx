import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { hasWebGL, loadCore } from '../core/loadCore'

/** Everything must be handed over by this point, finished or not. */
const GIVE_UP_MS = 1500

/** A battery that fills as the fonts, page and 3D scene really arrive. */
export function Loader({ rich, onDone }: { rich: boolean; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current!
    const fill = root.querySelector<HTMLElement>('[data-fill]')!
    const label = root.querySelector('[data-label]')!
    const tasks: Promise<unknown>[] = [
      document.fonts.ready,
      new Promise<void>((resolve) => {
        if (document.readyState === 'complete') resolve()
        else addEventListener('load', () => resolve(), { once: true })
      }),
    ]
    if (rich && hasWebGL()) tasks.push(loadCore())

    let alive = true
    let loaded = 0
    let shown = 0
    let finished = false
    tasks.forEach((t) =>
      t.catch(() => {}).finally(() => {
        loaded++
      }),
    )

    const finish = () => {
      if (finished) return
      finished = true
      gsap.ticker.remove(tick)
      gsap
        .timeline({ onComplete: () => alive && onDone() })
        .to('[data-battery]', { scale: 0.86, duration: 0.12, ease: 'power2.in' })
        .to('[data-battery]', { scale: 9, opacity: 0, duration: 0.42, ease: 'power3.in' })
        .to(root, { opacity: 0, duration: 0.25 }, '-=0.22')
    }
    const tick = (_: number, delta: number) => {
      const target = loaded / tasks.length
      shown = Math.min(1, target, shown + delta / 700)
      fill.style.transform = `scaleX(${shown})`
      label.textContent = `${Math.round(shown * 100)}%`
      root.setAttribute('aria-valuenow', String(Math.round(shown * 100)))
      if (shown >= 1) finish()
    }

    gsap.ticker.add(tick)
    const giveUp = setTimeout(() => (loaded = tasks.length), GIVE_UP_MS - 700)
    // Background tabs pause animation; never leave the page locked behind the loader.
    const failsafe = setTimeout(() => alive && onDone(), 2300)
    const skip = () => alive && onDone()
    addEventListener('keydown', skip)
    return () => {
      alive = false
      clearTimeout(giveUp)
      clearTimeout(failsafe)
      gsap.ticker.remove(tick)
      removeEventListener('keydown', skip)
    }
  }, [rich, onDone])

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label="Charging up the site"
      aria-valuemin={0}
      aria-valuemax={100}
      onClick={onDone}
      className="fixed inset-0 z-50 grid place-items-center bg-bg"
    >
      <div data-battery className="relative flex items-center">
        <div className="relative h-28 w-60 overflow-hidden rounded-[2rem] border-2 border-muted/50 p-2">
          <div data-fill style={{ transform: 'scaleX(0)' }} className="h-full origin-left rounded-[1.4rem] bg-cyan" />
          <p
            data-label
            className="absolute inset-0 grid place-items-center font-display text-4xl font-semibold text-white mix-blend-difference"
          >
            0%
          </p>
        </div>
        <div className="ml-1.5 h-10 w-2.5 rounded-r-lg bg-muted/50" />
      </div>
      <button type="button" onClick={onDone} className="absolute bottom-10 min-h-11 px-6 text-muted hover:text-fg">
        Skip intro
      </button>
    </div>
  )
}

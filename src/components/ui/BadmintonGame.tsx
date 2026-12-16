import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { sound } from '../../lib/sound'
import { Button } from './Button'

const SIZE = 76
const readBest = () => {
  try {
    return Number(localStorage.getItem('rally-best')) || 0
  } catch {
    return 0
  }
}

/** Keep the shuttle up. Each hit makes it fall a little faster. */
export function BadmintonGame() {
  const court = useRef<HTMLDivElement>(null)
  const shuttle = useRef<HTMLButtonElement>(null)
  const body = useRef({ x: 0, y: 0, vx: 0, vy: 0, gravity: 0 })
  const [state, setState] = useState<'idle' | 'playing' | 'over'>('idle')
  const [rally, setRally] = useState(0)
  const [best, setBest] = useState(readBest)

  const start = () => {
    const { clientWidth: w } = court.current!
    body.current = { x: w / 2 - SIZE / 2, y: 30, vx: 0, vy: -150, gravity: 520 }
    setRally(0)
    setState('playing')
  }

  const hit = () => {
    const b = body.current
    if (state !== 'playing' || b.vy < -120) return
    const { clientWidth: w } = court.current!
    const centre = (w / 2 - (b.x + SIZE / 2)) * 0.5
    b.gravity *= 1.035
    b.vy = -Math.sqrt(2 * b.gravity * Math.max(b.y - 8, 60))
    b.vx = centre + (Math.random() - 0.5) * Math.min(w, 520) * 0.7
    const count = rally + 1
    setRally(count)
    if (count > best) {
      setBest(count)
      try {
        localStorage.setItem('rally-best', String(count))
      } catch {
        // Best score simply will not persist.
      }
    }
    sound.tap()
  }

  useEffect(() => {
    if (state !== 'playing') return
    shuttle.current!.focus({ preventScroll: true })
    const tick = (_: number, ms: number) => {
      const { clientWidth: w, clientHeight: h } = court.current!
      const dt = Math.min(ms, 40) / 1000
      const b = body.current
      b.vy += b.gravity * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (b.x < 0 || b.x > w - SIZE) {
        b.x = Math.max(0, Math.min(w - SIZE, b.x))
        b.vx *= -0.8
      }
      // The cork leads, so it points along the direction of travel.
      const angle = Math.atan2(b.vy, b.vx) * (180 / Math.PI) - 90
      shuttle.current!.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${angle}deg)`
      if (b.y > h - SIZE * 0.8) setState('over')
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [state])

  return (
    <div ref={court} className="court relative h-[26rem] overflow-hidden rounded-[2rem]">
      <div aria-hidden className="court-net" />
      <div className="pointer-events-none absolute inset-x-7 top-6 flex justify-between">
        <p className="font-display text-5xl font-semibold tabular-nums">{rally}</p>
        <p className="text-muted">Best rally: {best}</p>
      </div>
      <button
        ref={shuttle}
        type="button"
        aria-label="Hit the shuttle"
        tabIndex={state === 'playing' ? 0 : -1}
        onPointerDown={hit}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          if (!e.repeat) hit()
        }}
        style={{ width: SIZE, height: SIZE }}
        className={`absolute top-0 left-0 touch-none ${state === 'playing' ? '' : 'invisible'}`}
      >
        <svg viewBox="0 0 60 60" aria-hidden className="pointer-events-none size-full">
          <path d="M12 4 24 40h12L48 4l-9 5-9-6-9 6z" fill="var(--text)" opacity="0.9" />
          <path d="M21 9l7 31M39 9l-7 31M30 4v36M16 18h28M20 29h20" stroke="var(--bg)" strokeWidth="1.5" />
          <path d="M22 40h16v5a8 8 0 0 1-16 0z" fill="var(--lime)" />
        </svg>
      </button>
      {state !== 'playing' && (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-5 px-6 text-center">
          <p role="status" className="max-w-[30ch] font-display text-2xl font-medium">
            {state === 'idle'
              ? 'Tap the shuttle before it lands. Space works too.'
              : `The shuttle landed after ${rally} ${rally === 1 ? 'hit' : 'hits'}.`}
          </p>
          <Button onClick={start}>{state === 'idle' ? 'Start a rally' : 'Play again'}</Button>
        </div>
      )}
    </div>
  )
}

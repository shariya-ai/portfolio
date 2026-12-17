import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { hasChosenMotion, prefersReduced, setMotionChoice } from '../lib/media'
import { playIntro } from '../world/journey'
import { Button } from './ui/Button'

const PETALS = 8

/** A flower that opens as the world loads, then the visitor steps through it. */
export function Welcome({ progress, ready, onDone }: { progress: number; ready: boolean; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [asking, setAsking] = useState(false)

  const enter = (full?: boolean) => {
    if (full !== undefined) setMotionChoice(full)
    setAsking(false)
    const leave = gsap.timeline({ onComplete: onDone })
    if (prefersReduced()) return leave.to(root.current, { autoAlpha: 0, duration: 0.3 })
    playIntro()
    leave
      .to('.welcome-flower', { scale: 13, rotate: 70, duration: 1.3, ease: 'power3.in' })
      .to('.welcome-words', { autoAlpha: 0, duration: 0.3 }, 0)
      .to(root.current, { autoAlpha: 0, duration: 0.5, ease: 'power1.in' }, 0.85)
  }

  useEffect(() => {
    if (!ready) return
    // This device asks for less motion, so ask before starting a moving journey.
    const timer = setTimeout(() => (prefersReduced() && !hasChosenMotion() ? setAsking(true) : enter()), 350)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  return (
    <div ref={root} className="welcome">
      <svg viewBox="-100 -100 200 200" aria-hidden className="welcome-flower">
        {Array.from({ length: PETALS }, (_, i) => {
          const open = Math.min(1, Math.max(0, progress * (PETALS + 1) - i))
          return (
            <g key={i} transform={`rotate(${(i / PETALS) * 360})`}>
              <path
                d="M0 0C-34-26-30-82 0-88 30-82 34-26 0 0Z"
                className={i % 2 ? 'petal-b' : 'petal-a'}
                style={{ transform: `scale(${0.18 + open * 0.82})`, opacity: 0.35 + open * 0.65 }}
              />
            </g>
          )
        })}
        <circle r="17" className="petal-heart" />
      </svg>
      <div className="welcome-words">
        {asking ? (
          <div role="dialog" aria-labelledby="ask" className="grid justify-items-center gap-5">
            <p id="ask" className="max-w-[26ch] text-center font-display text-3xl leading-tight">
              This site moves as you scroll. Shall we?
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button autoFocus onClick={() => enter(true)}>
                Take the walk
              </Button>
              <Button variant="paper" onClick={() => enter(false)}>
                Keep it still
              </Button>
            </div>
            <p className="max-w-[36ch] text-center text-muted">Your device asks for less motion, so it is up to you.</p>
          </div>
        ) : (
          <p role="status" className="font-display text-2xl">
            Opening the garden, {Math.round(progress * 100)}%
          </p>
        )}
      </div>
    </div>
  )
}

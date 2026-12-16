import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { profile } from '../../data/content'
import { useReducedMotion, useRich } from '../../lib/media'

/** Letters swing up into place, then stretch towards the pointer as it passes. */
export function KineticName({ id }: { id: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const rich = useRich()
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return
      gsap.from('[data-rise]', {
        yPercent: 70,
        rotateX: -80,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.6)',
        stagger: 0.045,
      })
      if (!rich) return
      const letters = gsap.utils.toArray<HTMLElement>('[data-letter]')
      const moves = letters.map((el) => ({
        el,
        y: gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' }),
        scale: gsap.quickTo(el, 'scaleY', { duration: 0.5, ease: 'power3' }),
      }))
      const onMove = (e: PointerEvent) => {
        if (scrollY > innerHeight) return
        const boxes = moves.map((m) => m.el.parentElement!.getBoundingClientRect())
        moves.forEach((m, i) => {
          const b = boxes[i]
          const d = Math.hypot(e.clientX - (b.left + b.width / 2), (e.clientY - (b.top + b.height / 2)) * 0.8)
          const near = Math.max(0, 1 - d / 240) ** 2
          m.y(-near * 10)
          m.scale(1 + near * 0.2)
        })
      }
      addEventListener('pointermove', onMove, { passive: true })
      return () => removeEventListener('pointermove', onMove)
    },
    { scope: ref, dependencies: [rich, reduced], revertOnUpdate: true },
  )

  return (
    <h1
      ref={ref}
      id={id}
      aria-label={profile.name}
      className="text-[clamp(4rem,15vw,12rem)] leading-[0.94] font-semibold tracking-[-0.06em] [perspective:900px]"
    >
      {profile.name.split(' ').map((word) => (
        <span key={word} aria-hidden className="block">
          {[...word].map((letter, i) => (
            <span key={i} data-rise className="inline-block">
              <span data-letter className="inline-block origin-bottom">
                {letter}
              </span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}

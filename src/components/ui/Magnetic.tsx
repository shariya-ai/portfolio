import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'
import { useRich } from '../../lib/media'

/** Pulls its child gently towards a nearby pointer. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const rich = useRich()
  useGSAP(
    () => {
      if (!rich) return
      const zone = ref.current!
      const target = zone.firstElementChild
      const x = gsap.quickTo(target, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' })
      const y = gsap.quickTo(target, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' })
      const onMove = (e: PointerEvent) => {
        const b = zone.getBoundingClientRect()
        x((e.clientX - (b.left + b.width / 2)) * 0.35)
        y((e.clientY - (b.top + b.height / 2)) * 0.35)
      }
      const onLeave = () => {
        x(0)
        y(0)
      }
      zone.addEventListener('pointermove', onMove)
      zone.addEventListener('pointerleave', onLeave)
      return () => {
        zone.removeEventListener('pointermove', onMove)
        zone.removeEventListener('pointerleave', onLeave)
      }
    },
    { dependencies: [rich], revertOnUpdate: true },
  )
  return (
    <span ref={ref} className="-m-3 inline-block p-3">
      <span className="inline-block">{children}</span>
    </span>
  )
}

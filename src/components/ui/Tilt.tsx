import { useRef, type PointerEvent, type ReactNode } from 'react'
import { useRich } from '../../lib/media'

/** Tilts in 3D under the pointer. `holo` adds a holographic glare that follows it. */
export function Tilt({ children, holo = false, className = '' }: { children: ReactNode; holo?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const rich = useRich()

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current!
    const b = el.parentElement!.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width
    const y = (e.clientY - b.top) / b.height
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 16}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const onLeave = () => {
    ref.current!.style.setProperty('--rx', '0deg')
    ref.current!.style.setProperty('--ry', '0deg')
  }

  return (
    <div className={`group/tilt [perspective:1000px] ${className}`} {...(rich && { onPointerMove: onMove, onPointerLeave: onLeave })}>
      <div ref={ref} className="tilt relative h-full">
        {children}
        {holo && <span aria-hidden className="holo" />}
      </div>
    </div>
  )
}

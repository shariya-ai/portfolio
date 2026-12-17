import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { projects } from '../data/content'
import { lockScroll, unlockScroll } from '../lib/scroll'
import { explore, useExploring, view } from '../world/journey'
import { Button } from './ui/Button'

const limit = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const turn = (yaw: number, pitch: number) => {
  view.yaw = limit(view.yaw + yaw, -2.6, 2.6)
  view.pitch = limit(view.pitch + pitch, 0.04, 1.15)
}
const zoom = (by: number) => (view.zoom = limit(view.zoom * by, 0.55, 1.35))

/** Full-screen handle for turning a project's 3D model by drag, wheel, pinch or arrow keys. */
export function Explorer() {
  const id = useExploring()
  return id ? <Handle key={id} id={id} /> : null
}

function Handle({ id }: { id: string }) {
  const root = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())

  useEffect(() => {
    const from = document.activeElement as HTMLElement | null
    const el = root.current!
    el.focus({ preventScroll: true })
    lockScroll()
    // Listeners set here because React registers wheel and touch handlers as passive.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      zoom(1 + limit(e.deltaY, -120, 120) * 0.0012)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') explore(null)
      else if (e.key === 'ArrowLeft') turn(-0.2, 0)
      else if (e.key === 'ArrowRight') turn(0.2, 0)
      else if (e.key === 'ArrowUp') turn(0, 0.12)
      else if (e.key === 'ArrowDown') turn(0, -0.12)
      else if (e.key === '+' || e.key === '=') zoom(0.9)
      else if (e.key === '-') zoom(1.1)
      else return
      e.preventDefault()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('wheel', onWheel)
      removeEventListener('keydown', onKey)
      unlockScroll()
      from?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div
      ref={root}
      role="application"
      tabIndex={-1}
      aria-label={`3D model of ${projects.find((p) => p.id === id)!.name}. Arrow keys turn it, plus and minus zoom, Escape goes back.`}
      className="explorer"
      onPointerDown={(e) => {
        if ((e.target as Element).closest('button')) return
        e.currentTarget.setPointerCapture(e.pointerId)
        fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }}
      onPointerMove={(e) => {
        const held = fingers.current
        const last = held.get(e.pointerId)
        if (!last) return
        const other = [...held].find(([key]) => key !== e.pointerId)?.[1]
        if (other) {
          const before = Math.hypot(last.x - other.x, last.y - other.y)
          zoom(before / Math.max(1, Math.hypot(e.clientX - other.x, e.clientY - other.y)))
        } else turn((last.x - e.clientX) * 0.007, (e.clientY - last.y) * 0.005)
        held.set(e.pointerId, { x: e.clientX, y: e.clientY })
      }}
      onPointerUp={(e) => fingers.current.delete(e.pointerId)}
      onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
    >
      <div className="explorer-bar">
        <p className="rounded-full bg-panel px-4 py-2 font-medium">Drag to turn, scroll or pinch to zoom</p>
        <Button onClick={() => explore(null)}>
          <ArrowLeft size={18} aria-hidden /> Back to the street
        </Button>
      </div>
    </div>
  )
}

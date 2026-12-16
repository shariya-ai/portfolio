import { animate, motion, useMotionValue, useMotionValueEvent } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { prefersReduced } from '../../lib/media'

const PLUG_W = 116
const SNAP = 64

/** Drag the plug across to the socket. It snaps home when it gets close. */
export function PlugSocket({ connected, onConnect }: { connected: boolean; onConnect: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const cable = useRef<SVGPathElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  /** Distance the plug must travel for its pins to enter the socket. */
  const travel = () => stage.current!.clientWidth - 112 - PLUG_W + 24

  const drawCable = useCallback(() => {
    const h = stage.current!.clientHeight / 2
    const px = x.get() + 14
    const py = h + y.get()
    const sag = Math.max(20, 90 - x.get() * 0.12)
    cable.current!.setAttribute('d', `M-400 ${h + 30} C${px - 260} ${h + sag + 30} ${px - 120} ${py + sag * 0.5} ${px} ${py}`)
  }, [x, y])

  useMotionValueEvent(x, 'change', drawCable)
  useMotionValueEvent(y, 'change', drawCable)

  useEffect(() => {
    const settle = () => {
      if (connected) {
        x.set(travel())
        y.set(0)
      }
      drawCable()
    }
    if (connected && !prefersReduced()) {
      animate(x, travel(), { type: 'spring', stiffness: 420, damping: 30 })
      animate(y, 0, { type: 'spring', stiffness: 420, damping: 30 })
    } else settle()
    addEventListener('resize', settle)
    return () => removeEventListener('resize', settle)
  }, [connected, drawCable, x, y])

  const check = () => {
    if (!connected && Math.hypot(travel() - x.get(), y.get()) < SNAP) onConnect()
  }

  return (
    <div ref={stage} className="relative h-56" aria-hidden>
      <svg className="absolute inset-0 size-full overflow-visible" fill="none">
        <path ref={cable} stroke={connected ? 'var(--cyan)' : 'var(--muted)'} strokeWidth="9" strokeLinecap="round" />
      </svg>
      <div className={`socket ${connected ? 'is-live' : ''}`}>
        <i />
        <i />
      </div>
      <motion.div
        drag={!connected}
        dragConstraints={stage}
        dragElastic={0.12}
        dragMomentum={false}
        onDrag={check}
        data-spark
        tabIndex={-1}
        style={{ x, y, width: PLUG_W }}
        whileTap={{ scale: 1.05 }}
        className={`absolute top-1/2 left-0 -mt-9 h-18 touch-none select-none ${connected ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <svg viewBox="0 0 116 72" className="size-full overflow-visible">
          <rect x="78" y="18" width="34" height="8" rx="3" fill="var(--muted)" />
          <rect x="78" y="46" width="34" height="8" rx="3" fill="var(--muted)" />
          <path d="M10 28h14V16Q24 4 36 4h34q12 0 12 12v40q0 12-12 12H36q-12 0-12-12V44H10z" fill={connected ? 'var(--cyan)' : 'var(--text)'} />
          <path d="M56 18 42 39h10l-2 15 15-21H55z" fill="var(--bg)" />
        </svg>
      </motion.div>
    </div>
  )
}

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/media'
import { useTheme } from '../../lib/theme'

const CELL = 64 // Matches .grid-base
const MAX_PULSES = 26
const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

interface Pulse {
  x: number
  y: number
  dx: number
  dy: number
  travelled: number
  life: number
}

/** Moving the pointer sends charge along the background grid's own lines. */
export function EnergyField() {
  const ref = useRef<HTMLCanvasElement>(null)
  const theme = useTheme()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const styles = getComputedStyle(document.documentElement)
    const colors = [styles.getPropertyValue('--cyan'), styles.getPropertyValue('--violet')]
    let pulses: Pulse[] = []
    let last = { x: -999, y: -999 }
    let dirty = false

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 34) return
      last = { x: e.clientX, y: e.clientY }
      const x = Math.round(e.clientX / CELL) * CELL
      const y = Math.round(e.clientY / CELL) * CELL
      const skip = Math.floor(Math.random() * 4)
      DIRECTIONS.forEach(([dx, dy], i) => {
        if (i !== skip && pulses.length < MAX_PULSES) pulses.push({ x, y, dx, dy, travelled: 0, life: 1 })
      })
    }

    const tick = () => {
      if (!pulses.length && !dirty) return
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      dirty = pulses.length > 0
      const frames = gsap.ticker.deltaRatio(60)
      ctx.lineWidth = 1.5
      pulses = pulses.filter((p) => p.life > 0.02)
      pulses.forEach((p, i) => {
        p.travelled += Math.min(5 * frames, CELL)
        p.life *= 0.965 ** frames
        const tail = Math.min(p.travelled, 60)
        const hx = p.x + p.dx * p.travelled
        const hy = p.y + p.dy * p.travelled
        ctx.strokeStyle = colors[i % 2]
        ctx.globalAlpha = p.life * 0.6
        ctx.beginPath()
        ctx.moveTo(hx - p.dx * tail, hy - p.dy * tail)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        if (p.travelled >= CELL) {
          // Reached a grid crossing: carry on, or sometimes turn a corner.
          p.x += p.dx * CELL
          p.y += p.dy * CELL
          p.travelled -= CELL
          if (Math.random() < 0.4) {
            const sign = Math.random() < 0.5 ? 1 : -1
            ;[p.dx, p.dy] = [p.dy * sign, p.dx * sign]
          }
        }
      })
    }

    resize()
    addEventListener('resize', resize)
    addEventListener('pointermove', onMove, { passive: true })
    gsap.ticker.add(tick)
    return () => {
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      gsap.ticker.remove(tick)
      ctx.clearRect(0, 0, innerWidth, innerHeight)
    }
  }, [theme, reduced])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-1 size-full" />
}

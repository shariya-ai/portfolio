import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/media'
import { damp } from '../../lib/scroll'
import { useAlwaysOnTop } from '../../lib/topLayer'

const COUNT = 9
const INTERACTIVE = 'a, button, [role="option"], [data-spark]'

/** A spark with a trailing tail. Over anything clickable the tail closes into a ring. */
export function SparkCursor() {
  const reduced = useReducedMotion()
  return reduced ? null : <Spark />
}

function Spark() {
  const ref = useRef<HTMLDivElement>(null)
  useAlwaysOnTop(ref)

  useEffect(() => {
    const root = document.documentElement
    const el = ref.current!
    const dots = [...el.children] as HTMLElement[]
    const trail = dots.map(() => ({ x: -50, y: -50 }))
    const pointer = { x: -50, y: -50 }
    let ring = 0
    let overLink = false
    let angle = 0

    const onMove = (e: PointerEvent) => {
      if (!root.classList.contains('spark-on')) {
        trail.forEach((t) => Object.assign(t, { x: e.clientX, y: e.clientY }))
        root.classList.add('spark-on')
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
      const target = e.target instanceof Element ? e.target : null
      overLink = !!target?.closest(INTERACTIVE)
      el.style.opacity = target?.closest('input, textarea') ? '0' : '1'
    }
    const onLeave = () => {
      el.style.opacity = '0'
    }

    const tick = () => {
      const headEase = damp(0.9)
      const tailEase = damp(0.42)
      ring += ((overLink ? 1 : 0) - ring) * damp(0.16)
      angle += 0.035 * gsap.ticker.deltaRatio(60)
      trail.forEach((t, i) => {
        const lead = i ? trail[i - 1] : pointer
        const ease = i ? tailEase : headEase
        t.x += (lead.x - t.x) * ease
        t.y += (lead.y - t.y) * ease
        // Blend each tail dot from its place in the trail to its place on the ring.
        const a = angle + (i / (COUNT - 1)) * Math.PI * 2
        const r = i ? ring : 0
        const x = t.x + (pointer.x + Math.cos(a) * 22 - t.x) * r
        const y = t.y + (pointer.y + Math.sin(a) * 22 - t.y) * r
        const scale = i ? (1 - i / COUNT) * (1 - ring) + 0.45 * ring : 1 - ring * 0.3
        dots[i].style.transform = `translate(${x}px, ${y}px) scale(${scale})`
      })
    }

    addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    gsap.ticker.add(tick)
    return () => {
      removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      gsap.ticker.remove(tick)
      root.classList.remove('spark-on')
    }
  }, [])

  return (
    <div ref={ref} popover="manual" aria-hidden className="layer-top spark">
      {Array.from({ length: COUNT }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}

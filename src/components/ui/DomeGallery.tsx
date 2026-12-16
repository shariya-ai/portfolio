import gsap from 'gsap'
import { useEffect, useRef, type CSSProperties } from 'react'
import { awards, leadership, media } from '../../data/content'
import { useReducedMotion } from '../../lib/media'
import { useInView } from '../../lib/useInView'

const COLS = 18
const ROWS = [-1, 0, 1]
const RADIUS = 900

const textTiles = [
  ...awards.map((a) => ({ big: a.place, small: a.name })),
  ...leadership.map((l) => ({ big: l.date.split(' ')[1], small: l.role })),
]

function Tile({ n }: { n: number }) {
  if (media.eventPhotos.length) {
    const photo = media.eventPhotos[n % media.eventPhotos.length]
    return <img src={photo.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
  }
  const tile = textTiles[n % textTiles.length]
  return (
    <div className={`dome-text tone-${n % 3}`}>
      <span className="font-display text-5xl font-semibold tracking-tight">{tile.big}</span>
      <span className="leading-tight font-medium">{tile.small}</span>
    </div>
  )
}

/**
 * The visitor stands inside a dome of tiles and drags to look around. The same facts
 * are listed as plain text next to it, so the dome is decorative to screen readers.
 */
export function DomeGallery() {
  const ref = useRef<HTMLDivElement>(null)
  const sphere = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, '300px 0px')
  const reduced = useReducedMotion()
  const view = useRef({ yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, held: false })

  useEffect(() => {
    if (!inView) return
    const el = ref.current!
    const v = view.current
    let last = { x: 0, y: 0 }

    const down = (e: PointerEvent) => {
      v.held = true
      last = { x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!v.held) return
      v.vYaw = (e.clientX - last.x) * 0.09
      v.vPitch = (e.clientY - last.y) * -0.05
      v.yaw += v.vYaw
      v.pitch = Math.max(-12, Math.min(12, v.pitch + v.vPitch))
      last = { x: e.clientX, y: e.clientY }
    }
    const up = () => {
      v.held = false
    }
    const tick = () => {
      const f = Math.min(gsap.ticker.deltaRatio(60), 3)
      if (!v.held) {
        v.vYaw *= 0.95 ** f
        v.vPitch *= 0.9 ** f
        v.yaw += (v.vYaw + (reduced ? 0 : 0.035)) * f
        v.pitch = Math.max(-12, Math.min(12, v.pitch + v.vPitch * f))
      }
      sphere.current!.style.transform = `translateZ(700px) rotateX(${v.pitch}deg) rotateY(${v.yaw}deg)`
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    gsap.ticker.add(tick)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      gsap.ticker.remove(tick)
    }
  }, [inView, reduced])

  return (
    <div ref={ref} aria-hidden data-spark className="dome">
      <div ref={sphere} className="dome-sphere">
        {inView && ROWS.flatMap((row) =>
          Array.from({ length: COLS }, (_, col) => {
            const style: CSSProperties = {
              transform: `translate(-50%, -50%) rotateY(${(col + (row ? 0.5 : 0)) * (360 / COLS)}deg) rotateX(${row * 14}deg) translateZ(${-RADIUS}px)`,
            }
            return (
              <div key={`${row}-${col}`} className="dome-tile" style={style}>
                <Tile n={col + (row + 1) * 2} />
              </div>
            )
          }),
        )}
      </div>
    </div>
  )
}

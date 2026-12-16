import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { useRich } from '../../lib/media'
import { useTheme } from '../../lib/theme'

interface Drop {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  spin: number
  color: number
}

const SCALE = 0.25 // Drawn small and stretched, which is also what makes it soft.

/**
 * Splash cursor: the pointer leaves swirls of charged ink. Same idea as the React
 * Bits component, written as a 2D canvas so the core stays the only WebGL scene.
 */
export function SplashCursor() {
  const ref = useRef<HTMLCanvasElement>(null)
  const rich = useRich()
  const theme = useTheme()

  useEffect(() => {
    if (!rich) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const styles = getComputedStyle(document.documentElement)
    const sprites = ['--cyan', '--violet', '--lime'].map((token) => {
      const sprite = document.createElement('canvas')
      sprite.width = sprite.height = 64
      const c = sprite.getContext('2d')!
      const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      const color = styles.getPropertyValue(token).trim()
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, `${color}00`)
      c.fillStyle = gradient
      c.fillRect(0, 0, 64, 64)
      return sprite
    })
    let drops: Drop[] = []
    let last = { x: 0, y: 0, t: 0 }
    let hue = 0
    let dirty = false

    const resize = () => {
      canvas.width = canvas.clientWidth * SCALE
      canvas.height = canvas.clientHeight * SCALE
    }
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      if (box.bottom < 0) return
      const x = (e.clientX - box.left) * SCALE
      const y = (e.clientY - box.top) * SCALE
      const dx = x - last.x
      const dy = y - last.y
      const fresh = e.timeStamp - last.t > 200
      last = { x, y, t: e.timeStamp }
      const speed = Math.hypot(dx, dy)
      if (fresh || speed < 0.8) return
      hue += 0.07
      if (drops.length > 70) drops.shift()
      drops.push({
        x,
        y,
        vx: dx * 0.16,
        vy: dy * 0.16,
        life: 1,
        size: 8 + Math.min(speed, 16),
        spin: (Math.random() - 0.5) * 0.12,
        color: Math.sin(hue) > 0.97 ? 2 : Math.sin(hue * 0.7) > 0 ? 0 : 1,
      })
    }
    const tick = () => {
      if (!drops.length && !dirty) return
      const f = Math.min(gsap.ticker.deltaRatio(60), 3)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over'
      dirty = drops.length > 0
      drops = drops.filter((d) => d.life > 0.02)
      for (const d of drops) {
        const c = Math.cos(d.spin * f)
        const s = Math.sin(d.spin * f)
        ;[d.vx, d.vy] = [(d.vx * c - d.vy * s) * 0.97 ** f, (d.vx * s + d.vy * c) * 0.97 ** f]
        d.x += d.vx * f
        d.y += d.vy * f
        d.size += 0.32 * f
        d.life *= 0.955 ** f
        ctx.globalAlpha = d.life * 0.3
        ctx.drawImage(sprites[d.color], d.x - d.size, d.y - d.size, d.size * 2, d.size * 2)
      }
    }

    resize()
    addEventListener('resize', resize)
    addEventListener('pointermove', onMove, { passive: true })
    gsap.ticker.add(tick)
    return () => {
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      gsap.ticker.remove(tick)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [rich, theme])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-1 size-full" />
}

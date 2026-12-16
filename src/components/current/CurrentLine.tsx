import { animate, svg } from 'animejs'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { buildTrace, lengthAtY, pointAtLength, toSvgPath, type Trace } from '../../lib/currentPath'
import { useReducedMotion } from '../../lib/media'
import { damp } from '../../lib/scroll'
import { sound } from '../../lib/sound'

/**
 * The current. A trace runs from node to node down the page; scrolling drives it
 * forward, and each section switches on when the current reaches its node.
 */
export function CurrentLine() {
  const svgRef = useRef<SVGSVGElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = svgRef.current!
    const head = headRef.current!
    const main = el.parentElement!
    const paths = el.querySelectorAll('path')
    const sections = [...main.querySelectorAll<HTMLElement>('[data-section]')]

    let trace: Trace = buildTrace([], 0)
    let stopLengths: number[] = []
    let drawn = 0
    let rendered = -1

    const measure = () => {
      const origin = main.getBoundingClientRect()
      const stops = sections.map((section) => {
        const node = section.querySelector('[data-node]')!.getBoundingClientRect()
        return {
          x: node.left + node.width / 2 - origin.left,
          y: node.top + node.height / 2 - origin.top,
          gapTop: section.getBoundingClientRect().top - origin.top,
        }
      })
      trace = buildTrace(stops, stops[stops.length - 1].y)
      stopLengths = stops.map((s) => lengthAtY(trace, s.y))
      const d = toSvgPath(trace)
      paths.forEach((p) => p.setAttribute('d', d))
      rendered = -1
    }
    measure()

    const draw = animate(svg.createDrawable(el.querySelectorAll<SVGPathElement>('[data-live]')), {
      draw: ['0 0', '0 1'],
      duration: 1000,
      ease: 'linear',
      autoplay: false,
    })

    const power = (section: HTMLElement) => {
      if (section.dataset.powered !== undefined) return
      section.dataset.powered = ''
      sound.powerUp()
    }

    const tick = () => {
      if (!trace.total) return
      const max = document.documentElement.scrollHeight - innerHeight
      const progress = max > 0 ? scrollY / max : 1
      // The head leads the reader and reaches the very bottom as the page ends.
      const target = lengthAtY(trace, scrollY + innerHeight * (0.62 + 0.38 * progress))
      drawn = reduced ? trace.total : drawn + (target - drawn) * damp(0.14)
      if (!reduced && Math.abs(target - drawn) < 0.5) drawn = target
      if (drawn === rendered) return
      rendered = drawn

      draw.seek((drawn / trace.total) * 1000)
      const p = pointAtLength(trace, drawn)
      head.setAttribute('transform', `translate(${p.x} ${p.y})`)
      stopLengths.forEach((l, i) => drawn >= l - 2 && power(sections[i]))
    }

    const observer = new ResizeObserver(measure)
    observer.observe(main)
    gsap.ticker.add(tick)
    return () => {
      observer.disconnect()
      gsap.ticker.remove(tick)
      draw.revert()
      sections.forEach((s) => delete s.dataset.powered)
    }
  }, [reduced])

  return (
    <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 -z-1 size-full" fill="none">
      <defs>
        <linearGradient id="current" x1="0" y1="0" x2="0" y2="100%" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--cyan)" />
          <stop offset="0.5" stopColor="var(--violet)" />
          <stop offset="0.8" stopColor="var(--cyan)" />
          <stop offset="1" stopColor="var(--lime)" />
        </linearGradient>
        <radialGradient id="head-glow">
          <stop offset="0" stopColor="var(--cyan)" stopOpacity="0.8" />
          <stop offset="1" stopColor="var(--cyan)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path stroke="var(--wire)" strokeWidth="2" strokeLinejoin="round" />
      <path data-live stroke="url(#current)" strokeWidth="9" strokeLinejoin="round" opacity="0.16" />
      <path data-live stroke="url(#current)" strokeWidth="2.5" strokeLinejoin="round" />
      <g ref={headRef}>
        <circle r="34" fill="url(#head-glow)" />
        <circle r="4.5" fill="var(--text)" />
      </g>
    </svg>
  )
}

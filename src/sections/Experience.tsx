import { useGSAP } from '@gsap/react'
import { animate } from 'animejs/animation'
import { createDrawable } from 'animejs/svg'
import gsap from 'gsap'
import { useRef } from 'react'
import { experience } from '../data/content'
import { useRich } from '../lib/media'
import { gutters, Section, SectionTitle } from './Section'

// Oldest first, so the current runs forward in time.
const stops = [...experience].reverse()

// Track geometry in px. The line steps between stops like a board trace.
const TRACK = 2700
const LINE_Y = 120
const STOP_X = [820, 1640]
const LINE = `M0 ${LINE_Y}H470l40-60h190l40 60H1180l40 60h200l40-60H2080l40-60h120l40 60H${TRACK}`

function Details({ item }: { item: (typeof experience)[number] }) {
  return (
    <>
      <h3 className="text-[clamp(1.9rem,3vw,3rem)] font-semibold">{item.role}</h3>
      <p className="mt-3 text-lg text-cyan">
        {item.org}, {item.place}
      </p>
      {item.points.map((point) => (
        <p key={point} className="mt-4 max-w-[46ch] text-lg">
          {point}
        </p>
      ))}
    </>
  )
}

/** Scrolling down travels sideways. Dates drift at their own speed behind the stops. */
function Timeline() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = ref.current!
      const distance = () => TRACK - innerWidth
      const draw = animate(createDrawable(root.querySelectorAll<SVGPathElement>('[data-live]')), {
        draw: ['0 0', '0 1'],
        duration: 1000,
        ease: 'linear',
        autoplay: false,
      })
      const nodes = [...root.querySelectorAll<HTMLElement>('[data-stop]')]

      const scrollTrigger = { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true }
      gsap
        .timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger,
          onUpdate() {
            // The head stays around two thirds across the screen until the line runs out.
            const x = innerWidth * 0.55 + this.progress() * (TRACK - innerWidth * 0.55)
            draw.seek((x / TRACK) * 1000)
            nodes.forEach((n, i) => n.toggleAttribute('data-lit', x > STOP_X[i]))
          },
        })
        .fromTo('[data-track]', { x: 0 }, { x: () => -distance() }, 0)
        .fromTo('[data-drift]', { x: 260 }, { x: -260 }, 0)
      draw.seek(innerWidth * 0.55 * (1000 / TRACK))
      return () => draw.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} style={{ height: `calc(100svh + ${TRACK}px - 100vw)`, minHeight: '160svh' }}>
      <div className="timeline-window sticky top-0 h-svh overflow-hidden">
        <div data-track className="relative h-full" style={{ width: TRACK }}>
          <div className="absolute top-[14%] left-[calc(max(0px,50vw-40rem)+7rem)]">
            <SectionTitle id="experience">Experience</SectionTitle>
          </div>
          <svg
            aria-hidden
            width={TRACK}
            height={LINE_Y * 2}
            fill="none"
            strokeLinejoin="round"
            className="absolute left-0"
            style={{ top: `calc(50% - ${LINE_Y}px)` }}
          >
            <path d={LINE} stroke="var(--wire)" strokeWidth="2" />
            <path data-live d={LINE} stroke="var(--violet)" strokeWidth="10" opacity="0.2" />
            <path data-live d={LINE} stroke="var(--cyan)" strokeWidth="3" />
          </svg>
          {stops.map((item, i) => (
            <div key={item.org} data-stop className="stop" style={{ left: STOP_X[i] }}>
              <p data-drift className="stop-date font-display font-semibold">
                {item.date}
              </p>
              <span aria-hidden className="stop-node" />
              <div className="stop-card">
                <Details item={item} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Experience() {
  const rich = useRich()
  return (
    <Section id="experience" bare>
      {rich ? (
        <Timeline />
      ) : (
        <div className={`${gutters} py-32 md:py-40`}>
          <SectionTitle id="experience">Experience</SectionTitle>
          <ol className="mt-14 space-y-16">
            {stops.map((item) => (
              <li key={item.org}>
                <p className="mb-3 text-muted">{item.date}</p>
                <Details item={item} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </Section>
  )
}

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useState } from 'react'
import { certifications, profile } from '../data/content'
import { useReducedMotion } from '../lib/media'
import { sound } from '../lib/sound'
import { Section } from './Section'

type Certificate = (typeof certifications)[number]

const VISIBLE = 4
const COUNT = certifications.length

function Sheet({ cert, depth, onThrow }: { cert: Certificate; depth: number; onThrow: () => void }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateY = useTransform(x, [-300, 300], [-28, 28])
  const rotateX = useTransform(y, [-300, 300], [22, -22])
  const top = depth === 0

  const onDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    if (Math.hypot(offset.x, offset.y) > 130 || Math.hypot(velocity.x, velocity.y) > 650) onThrow()
  }

  return (
    <motion.div
      aria-hidden={!top}
      data-spark={top || undefined}
      drag={top}
      tabIndex={-1}
      dragSnapToOrigin
      dragElastic={0.9}
      dragTransition={{ bounceStiffness: 260, bounceDamping: 22 }}
      onDragEnd={onDragEnd}
      style={{ x, y, rotateX, rotateY, zIndex: COUNT - depth, pointerEvents: top ? 'auto' : 'none' }}
      initial={false}
      animate={{
        top: Math.min(depth, VISIBLE) * -16,
        scale: 1 - Math.min(depth, VISIBLE) * 0.045,
        rotate: reduced || top ? 0 : (depth % 2 ? 1 : -1) * (1.2 + depth * 0.5),
        opacity: depth < VISIBLE ? 1 : 0,
      }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className={`paper absolute inset-x-0 flex aspect-[1.42] flex-col justify-between rounded-lg p-[7%] select-none ${top ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`}
    >
      <p className="font-display text-[clamp(1.5rem,3.1vw,2.6rem)] leading-tight font-semibold tracking-tight text-balance">
        {cert.name}
      </p>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-lg font-medium">{profile.name}</p>
          <p className="opacity-70">
            {cert.issuer}, {cert.date}
          </p>
        </div>
        <svg aria-hidden viewBox="0 0 60 60" className="w-14 shrink-0 md:w-18">
          <circle cx="30" cy="30" r="27" fill="none" stroke="#5b3fc4" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="30" cy="30" r="21" fill="#5b3fc4" />
          <path d="M33 16 21 32h8l-1 12 12-17h-8z" fill="#f6f1e4" />
        </svg>
      </div>
    </motion.div>
  )
}

export function Certifications() {
  const [front, setFront] = useState(0)
  const go = (to: number) => {
    setFront((to + COUNT) % COUNT)
    sound.tap()
  }

  return (
    <Section id="certifications" title="Certifications" side="right">
      <div className="grid items-center gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <ul className="order-2 lg:order-1">
          {certifications.map((c, i) => (
            <li key={c.name} className="border-b border-edge">
              <button
                type="button"
                aria-pressed={i === front}
                onClick={() => go(i)}
                className={`flex min-h-14 w-full items-center justify-between gap-6 py-3 text-left ${i === front ? 'text-cyan' : ''}`}
              >
                <span className={`font-display text-lg font-medium transition-transform duration-300 ease-surge ${i === front ? 'translate-x-3' : ''}`}>{c.name}</span>
                <span className="shrink-0 text-right text-sm text-muted">
                  {c.issuer}
                  <br />
                  {c.date}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="order-1 lg:order-2">
          <div className="relative mx-auto mt-16 aspect-[1.42] max-w-xl [perspective:1200px]">
            {certifications.map((c, i) => (
              <Sheet key={c.name} cert={c} depth={(i - front + COUNT) % COUNT} onThrow={() => go(front + 1)} />
            ))}
          </div>
          <div className="mt-8 flex items-center justify-center gap-3">
            <button type="button" aria-label="Previous certificate" onClick={() => go(front - 1)} className="glass grid size-12 place-items-center rounded-full active:scale-90">
              <ChevronLeft size={20} aria-hidden />
            </button>
            <p className="px-2 text-muted">Drag one off the stack</p>
            <button type="button" aria-label="Next certificate" onClick={() => go(front + 1)} className="glass grid size-12 place-items-center rounded-full active:scale-90">
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </Section>
  )
}

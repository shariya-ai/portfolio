import gsap from 'gsap'
import { useSyncExternalStore } from 'react'
import { prefersReduced } from '../lib/media'
import { damp } from '../lib/scroll'
import { scrollToTime, STAY, type Dwell } from './rail'

/**
 * The one clock for the site. It turns scroll into journey time, moves the page's cards in step
 * with the camera, and hands the time to the 3D world. The page still works without that world.
 */
interface Scene {
  render: (t: number, intro: number) => void
}

let dwells: Dwell[] = []
let cards: HTMLElement[] = []
let scene: Scene | null = null
let now = 0
let settled = false
const intro = { value: 0 }

const smooth = gsap.utils.pipe(gsap.utils.clamp(0, 1), (x: number) => x * x * (3 - 2 * x))
const ramp = (from: number, to: number, x: number) => smooth((x - from) / (to - from))

export function measure() {
  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')]
  for (const pin of document.querySelectorAll<HTMLElement>('.stop-pin')) {
    // A card taller than the screen scrolls through to its end before it pins.
    pin.style.top = `${Math.min(0, innerHeight - pin.offsetHeight)}px`
  }
  cards = stops.map((s) => s.querySelector<HTMLElement>('[data-card]')!)
  dwells = stops.map((s) => {
    const start = s.getBoundingClientRect().top + scrollY
    return { start, end: Math.max(start + 1, start + s.offsetHeight - innerHeight) }
  })
}

function poseCards(t: number) {
  const still = prefersReduced()
  cards.forEach((card, i) => {
    const d = t - i
    const arriving = i === 0 ? 1 : ramp(-0.2, -0.02, d)
    const leaving = i === cards.length - 1 ? 0 : ramp(STAY + 0.02, STAY + 0.2, d)
    const shown = still ? 1 : arriving * (1 - leaving)
    card.style.opacity = String(shown)
    card.style.pointerEvents = shown > 0.5 ? '' : 'none'
    // Walking past a card brings it closer, as if it hung in the air beside the path.
    card.style.transform = still || (arriving === 1 && leaving === 0) ? '' : `translateY(${(1 - arriving) * 40}px) scale(${0.92 + arriving * 0.08 + leaving * 0.14})`
  })
}

function tick() {
  if (!dwells.length) return
  let target = scrollToTime(dwells, scrollY)
  // Without motion the view holds still at each stop and cuts to the next.
  if (prefersReduced()) target = Math.min(cards.length - 1, Math.round(target - STAY / 2)) + STAY / 2
  const before = now
  now = settled && !prefersReduced() ? now + (target - now) * damp(0.16) : target
  if (Math.abs(target - now) < 0.0002) now = target
  settled = true
  if (before !== now) poseCards(now)
  scene?.render(now, intro.value)
}

export function startJourney() {
  measure()
  poseCards(now)
  gsap.ticker.add(tick)
  const observer = new ResizeObserver(() => {
    measure()
    poseCards(now)
  })
  observer.observe(document.querySelector('main')!)
  addEventListener('resize', measure)
  return () => {
    gsap.ticker.remove(tick)
    observer.disconnect()
    removeEventListener('resize', measure)
  }
}

export const attachScene = (s: Scene | null) => {
  scene = s
  // The camera glides in from high above when the visitor arrives.
  intro.value = s && !prefersReduced() && scrollY < 50 ? 1 : 0
}
export const playIntro = () => gsap.to(intro, { value: 0, duration: 3, ease: 'power3.out' })

/** Cut straight to wherever the page now is, instead of flying there. */
export const cutToScroll = () => {
  settled = false
}
/** Scroll position just inside a stop, where its card is fully open. */
export const stopTop = (el: Element) => {
  const i = cards.findIndex((c) => el.contains(c))
  if (i < 0) return null
  const { start, end } = dwells[i]
  return { y: i ? start + (end - start) * 0.12 : 0, far: Math.abs(now - i) > 2.2 }
}
export const stopOf = (card: Element) => cards.findIndex((c) => c.contains(card))
export const isOpen = (i: number) => Number(cards[i]?.style.opacity || 1) > 0.9

/* ---------- Looking around a project ---------- */
let exploring: string | null = null
const listeners = new Set<() => void>()
export const view = { yaw: 0, pitch: 0.2, zoom: 1 }
export function explore(id: string | null) {
  exploring = id
  Object.assign(view, { yaw: 0, pitch: 0.28, zoom: 1 })
  document.documentElement.toggleAttribute('data-exploring', !!id)
  listeners.forEach((l) => l())
}
export const exploringNow = () => exploring
export const useExploring = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, exploringNow)

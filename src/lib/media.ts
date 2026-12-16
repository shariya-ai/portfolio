import { useSyncExternalStore } from 'react'

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', notify)
      return () => mq.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
}

export const FINE_POINTER = '(hover: hover) and (pointer: fine)'

/* Motion follows the device setting until the visitor picks for themselves.
   <html data-motion> is the single source of truth; index.html sets it before first paint. */
const root = document.documentElement
const system = window.matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set<() => void>()

const savedChoice = () => {
  try {
    return localStorage.getItem('motion')
  } catch {
    return null
  }
}

function setMotion(value: 'full' | 'reduced') {
  root.dataset.motion = value
  listeners.forEach((l) => l())
}

system.addEventListener('change', () => {
  if (!savedChoice()) setMotion(system.matches ? 'reduced' : 'full')
})

export const prefersReduced = () => root.dataset.motion === 'reduced'

export function toggleMotion() {
  const next = prefersReduced() ? 'full' : 'reduced'
  try {
    localStorage.setItem('motion', next)
  } catch {
    // Storage can be blocked; the choice still holds for this visit.
  }
  setMotion(next)
}

export const useReducedMotion = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, prefersReduced)

/** Room, pointer and consent for the full effects: pinned scenes, WebGL, 3D tilt. */
export function useRich(): boolean {
  const roomy = useMedia(`${FINE_POINTER} and (min-width: 1024px) and (min-height: 600px)`)
  const reduced = useReducedMotion()
  return roomy && !reduced
}

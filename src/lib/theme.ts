import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { prefersReduced } from './media'

export type Theme = 'dark' | 'light'

const root = document.documentElement
const listeners = new Set<() => void>()
const current = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark')

function apply(theme: Theme) {
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#2B2350' : '#FBE3E4')
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage can be blocked; the switch still works for this visit.
  }
  listeners.forEach((l) => l())
}

/** Flip the theme with a circle that opens from the switch itself. */
export function toggleTheme(origin?: Element | null) {
  const next: Theme = current() === 'dark' ? 'light' : 'dark'
  if (!document.startViewTransition || prefersReduced()) return apply(next)

  const box = origin?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : innerWidth / 2
  const y = box ? box.top + box.height / 2 : innerHeight
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  const transition = document.startViewTransition(() => flushSync(() => apply(next)))
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {}) // Skipped transitions (e.g. a hidden tab) still apply the theme.
}

export const useTheme = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, current)

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { cutToScroll, stopTop } from '../world/journey'
import { prefersReduced, useReducedMotion } from './media'

gsap.registerPlugin(useGSAP)

let lenis: Lenis | null = null

/** Turns a per-frame easing factor (at 60fps) into one that feels the same at any frame rate. */
export const damp = (factor: number) => 1 - (1 - factor) ** gsap.ticker.deltaRatio(60)

/** Smooth scrolling driven by GSAP's ticker, so the page and the 3D world share one clock. */
export function useSmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const instance = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 })
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick, false, true)
    gsap.ticker.lagSmoothing(0)
    lenis = instance
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [reduced])
}

export const lockScroll = () => lenis?.stop()
export const unlockScroll = () => lenis?.start()

function jump(y: number) {
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(y, { immediate: true, force: true })
  } else scrollTo({ top: y, behavior: 'instant' })
  cutToScroll()
}

/**
 * Go to a section and move keyboard focus there. Neighbouring stops are a short walk;
 * anything further fades through a drift of petals instead of racing past everything between.
 */
export function goToSection(target: string | HTMLElement, immediate = false) {
  const el = typeof target === 'string' ? document.getElementById(target) : target
  if (!el) return
  el.focus({ preventScroll: true })
  if (el.id) history.replaceState(null, '', el.id === 'home' ? location.pathname : `#${el.id}`)
  const stop = stopTop(el)
  const y = stop?.y ?? el.getBoundingClientRect().top + scrollY
  if (immediate || prefersReduced() || !lenis) return jump(y)
  if (!stop?.far) return lenis.scrollTo(y, { duration: 2.2, force: true })
  const veil = document.querySelector('.veil')!
  gsap
    .timeline()
    .to(veil, { autoAlpha: 1, duration: 0.35, ease: 'power2.in' })
    .call(() => jump(y))
    .to(veil, { autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, '+=0.12')
}

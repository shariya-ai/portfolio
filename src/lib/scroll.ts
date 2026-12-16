import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { useReducedMotion } from './media'

gsap.registerPlugin(ScrollTrigger, useGSAP)

let lenis: Lenis | null = null

/** Turns a per-frame easing factor (at 60fps) into one that feels the same at any frame rate. */
export const damp = (factor: number) => 1 - (1 - factor) ** gsap.ticker.deltaRatio(60)

/** Smooth scrolling driven by GSAP's ticker, so ScrollTrigger and Lenis share one clock. */
export function useSmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const instance = new Lenis({ lerp: 0.11 })
    const tick = (time: number) => instance.raf(time * 1000)
    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis = instance
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [reduced])
}

/** Scroll scenes measure the page once; remeasure whenever its height really changes. */
export function useLayoutRefresh() {
  useEffect(() => {
    const main = document.querySelector('main')!
    let height = main.offsetHeight
    let timer = 0
    const observer = new ResizeObserver(() => {
      if (main.offsetHeight === height) return
      height = main.offsetHeight
      clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    observer.observe(main)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [])
}

export const lockScroll = () => lenis?.stop()
export const unlockScroll = () => lenis?.start()

/** Scroll to a section and move keyboard focus there. */
export function goToSection(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  el.focus({ preventScroll: true })
  history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`)
  if (!lenis) return el.scrollIntoView()
  lenis.resize() // Its cached page height can be stale, which would cut the scroll short.
  lenis.scrollTo(el, { duration: 1.4, force: true, immediate })
}

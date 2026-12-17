import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState, type FocusEvent } from 'react'
import { Explorer } from './components/Explorer'
import { CommandPalette } from './components/nav/CommandPalette'
import { Dock } from './components/nav/Dock'
import { MobileMenu } from './components/nav/MobileMenu'
import { Toaster } from './components/ui/Toaster'
import { Welcome } from './components/Welcome'
import { WorldCanvas } from './components/WorldCanvas'
import { useReducedMotion } from './lib/media'
import { goToSection, useSmoothScroll } from './lib/scroll'
import { Sections } from './sections/Sections'
import { isOpen, startJourney, stopOf } from './world/journey'

export type Overlay = 'menu' | 'palette' | null

/** Tabbing into a card that is still down the road takes the visitor to it. */
function followFocus(e: FocusEvent) {
  const el = e.target as HTMLElement
  const stop = el.closest<HTMLElement>('[data-stop]')
  if (!stop || el === stop || isOpen(stopOf(stop))) return
  goToSection(stop, true)
  el.focus({ preventScroll: true })
}

export default function App() {
  useSmoothScroll()
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [welcoming, setWelcoming] = useState(true)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const markReady = useCallback(() => setReady(true), [])
  const enter = useCallback(() => setWelcoming(false), [])

  useEffect(startJourney, [])

  // Deep links: jump once fonts have set the final layout.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) void document.fonts.ready.then(() => goToSection(id, true))
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOverlay((o) => (o === 'palette' ? null : 'palette'))
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const close = () => setOverlay(null)

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault()
          goToSection('about')
        }}
        className="fixed top-4 left-4 z-50 -translate-y-24 rounded-full bg-panel px-5 py-3 focus:translate-y-0"
      >
        Skip to content
      </a>
      <WorldCanvas onProgress={setProgress} onReady={markReady} />
      <main inert={welcoming} onFocus={followFocus}>
        <Sections />
      </main>
      <Dock onOpen={setOverlay} />
      <MobileMenu open={overlay === 'menu'} onClose={close} />
      <CommandPalette open={overlay === 'palette'} onClose={close} />
      <Explorer />
      <Toaster />
      <div className="veil" aria-hidden />
      {welcoming && <Welcome progress={progress} ready={ready} onDone={enter} />}
    </MotionConfig>
  )
}

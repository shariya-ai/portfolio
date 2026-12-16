import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { CoreStage } from './components/core/CoreStage'
import { CurrentLine } from './components/current/CurrentLine'
import { EnergyField } from './components/current/EnergyField'
import { SparkCursor } from './components/current/SparkCursor'
import { Loader } from './components/hero/Loader'
import { CommandPalette } from './components/nav/CommandPalette'
import { Dock } from './components/nav/Dock'
import { MobileMenu } from './components/nav/MobileMenu'
import { Toaster } from './components/ui/Toaster'
import { FINE_POINTER, prefersReduced, useMedia, useReducedMotion, useRich } from './lib/media'
import { goToSection, useLayoutRefresh, useSmoothScroll } from './lib/scroll'
import { Sections } from './sections/Sections'

export type Overlay = 'menu' | 'palette' | null

export default function App() {
  useSmoothScroll()
  useLayoutRefresh()
  const reduced = useReducedMotion()
  const finePointer = useMedia(FINE_POINTER)
  const rich = useRich()
  // Direct links and reduced motion go straight to the content.
  const [booting, setBooting] = useState(() => !location.hash && !prefersReduced())
  const finishBoot = useCallback(() => setBooting(false), [])
  const [overlay, setOverlay] = useState<Overlay>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOverlay((o) => (o === 'palette' ? null : 'palette'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Deep links: jump once React has rendered and fonts have set the final layout.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) void document.fonts.ready.then(() => goToSection(id, true))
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
        className="glass-solid fixed top-4 left-4 z-50 -translate-y-24 rounded-full px-5 py-3 focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="grid-base" aria-hidden />
      {finePointer && <EnergyField />}
      <CoreStage />
      <main className="relative" inert={booting}>
        <CurrentLine live={!booting} />
        <Sections ready={!booting} />
      </main>
      <Dock onOpen={setOverlay} />
      <MobileMenu open={overlay === 'menu'} onClose={close} />
      <CommandPalette open={overlay === 'palette'} onClose={close} />
      <Toaster />
      <div className="grain" aria-hidden />
      {finePointer && <SparkCursor />}
      {booting && <Loader rich={rich} onDone={finishBoot} />}
    </MotionConfig>
  )
}

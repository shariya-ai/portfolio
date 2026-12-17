import { useEffect, useRef } from 'react'
import { FINE_POINTER } from '../lib/media'
import { attachScene } from '../world/journey'

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

/** The 3D world behind the page. It loads after the page itself, which reads fine without it. */
export function WorldCanvas({ onProgress, onReady }: { onProgress: (p: number) => void; onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let gone = false
    let dispose = () => {}
    const lite = !matchMedia(FINE_POINTER).matches || innerWidth < 900
    const load = async () => {
      if (!hasWebGL()) return onReady()
      try {
        const { createWorld } = await import('../world/engine')
        const world = await createWorld(ref.current!, lite, (p) => !gone && onProgress(p))
        if (gone) return world.dispose()
        dispose = world.dispose
        attachScene(world)
        ref.current!.dataset.ready = ''
      } catch (error) {
        console.error('The 3D world could not start; showing the page without it.', error)
      }
      onReady()
    }
    void load()
    return () => {
      gone = true
      attachScene(null)
      dispose()
    }
  }, [onProgress, onReady])
  return <canvas ref={ref} aria-hidden className="world" />
}

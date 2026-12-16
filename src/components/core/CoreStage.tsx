import { lazy, Suspense, useEffect, useState } from 'react'
import { useRich } from '../../lib/media'
import { hasWebGL, loadCore } from './loadCore'

const EnergyCore = lazy(loadCore)

/** 0 at the top of the page, 1 once the camera has flown through the core into About. */
function getProgress() {
  const about = document.getElementById('about')
  if (!about) return 0
  const end = about.getBoundingClientRect().top + scrollY + innerHeight * 0.7
  return Math.min(1, Math.max(0, scrollY / end))
}

/** The only WebGL scene on the site. It stops rendering as soon as it leaves the screen. */
export function CoreStage() {
  const rich = useRich()
  const [active, setActive] = useState(true)

  useEffect(() => {
    if (!rich) return
    const update = () => setActive(getProgress() < 1)
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [rich])

  if (!rich || !hasWebGL()) return null
  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 -z-1 ${active ? '' : 'invisible'}`}>
      <Suspense>
        <EnergyCore active={active} getProgress={getProgress} />
      </Suspense>
    </div>
  )
}

/** Touch and reduced-motion version: the same core in plain CSS. */
export function CssCore() {
  const rich = useRich()
  if (rich && hasWebGL()) return null
  return (
    <div aria-hidden className="css-core">
      <i />
      <i />
      <i />
    </div>
  )
}

import { Download } from 'lucide-react'
import { CssCore } from '../components/core/CoreStage'
import { KineticName } from '../components/hero/KineticName'
import { RotatingRole } from '../components/hero/RotatingRole'
import { SplashCursor } from '../components/hero/SplashCursor'
import { Button, ButtonLink } from '../components/ui/Button'
import { Magnetic } from '../components/ui/Magnetic'
import { media } from '../data/content'
import { toggleMotion, useReducedMotion } from '../lib/media'
import { goToSection } from '../lib/scroll'
import { gutters, Section } from './Section'

export function Hero({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion()
  return (
    <Section id="home" bare>
      <SplashCursor />
      <div className="relative overflow-clip">
        <CssCore />
        <div className={`${gutters} relative flex min-h-svh flex-col justify-center pt-20 pb-32`}>
          {/* Remounts when the loader finishes, so the letters rise in view. */}
          <KineticName key={String(ready)} id="home-title" />
          <div className="mt-9 text-xl text-muted md:text-2xl">
            <RotatingRole />
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Magnetic>
              <Button onClick={() => goToSection('projects')}>Explore my work</Button>
            </Magnetic>
            <Magnetic>
              <ButtonLink href={media.resume} download>
                <Download size={18} aria-hidden />
                Download resume
              </ButtonLink>
            </Magnetic>
            {reduced && (
              <Magnetic>
                <Button variant="glass" onClick={toggleMotion}>
                  Turn on motion
                </Button>
              </Magnetic>
            )}
          </div>
        </div>
      </div>
    </Section>
  )
}

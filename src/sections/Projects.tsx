import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { RotateCw } from 'lucide-react'
import { lazy, Suspense, useRef, useState, type ComponentType } from 'react'
import { Button } from '../components/ui/Button'
import { projects } from '../data/content'
import { useRich } from '../lib/media'
import { useInView } from '../lib/useInView'
import { gutters, Section, SectionTitle } from './Section'

type Project = (typeof projects)[number]

const demos: Record<Project['id'], ComponentType> = {
  'smart-energy': lazy(() => import('../components/demos/EnergyDemo')),
  'campus-resources': lazy(() => import('../components/demos/CampusDemo')),
  'pawsitive-life': lazy(() => import('../components/demos/PetDemo')),
}

/** Fetches and mounts a demo only when the visitor is about a screen away from it. */
function LazyDemo({ id }: { id: Project['id'] }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, '900px 0px')
  const [mounted, setMounted] = useState(false)
  if (near && !mounted) setMounted(true)
  const Demo = demos[id]
  return (
    <div ref={ref} className="min-h-[26rem] min-w-0">
      {mounted && (
        <Suspense>
          <Demo />
        </Suspense>
      )}
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const [flipped, setFlipped] = useState(false)
  const card = useRef<HTMLElement>(null)

  const flip = () => {
    setFlipped(!flipped)
    // The pressed button is now on the hidden face; follow the card round.
    requestAnimationFrame(() =>
      card.current?.querySelector<HTMLElement>(`[data-face="${flipped ? 'front' : 'back'}"] [data-flip]`)?.focus({ preventScroll: true }),
    )
  }

  return (
    <article ref={card} aria-labelledby={project.id} className="w-full [perspective:2000px]">
      <div className={`flip ${flipped ? 'is-flipped' : ''}`}>
        <div data-face="front" inert={flipped} className={`face project-${project.id}`}>
          <div className="grid h-full gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
            <div className="flex flex-col items-start justify-between gap-8">
              <div>
                <h3 id={project.id} className="text-[clamp(2rem,3.4vw,3.4rem)] font-semibold">
                  {project.name}
                </h3>
                <p className="mt-4 text-muted">{project.date}</p>
                <p className="mt-6 max-w-[44ch] text-lg">{project.description}</p>
              </div>
              <Button data-flip variant="glass" onClick={flip}>
                <RotateCw size={17} aria-hidden />
                See how it was built
              </Button>
            </div>
            <LazyDemo id={project.id} />
          </div>
        </div>
        <div data-face="back" inert={!flipped} className={`face face-back project-${project.id}`}>
          <div className="flex h-full flex-col items-start justify-between gap-10">
            <dl className="grid w-full gap-x-14 gap-y-9 lg:grid-cols-2">
              <div>
                <dt className="text-muted">Problem</dt>
                <dd className="mt-3 font-display text-[clamp(1.4rem,2.2vw,2.1rem)] leading-snug font-medium">{project.problem}</dd>
              </div>
              <div>
                <dt className="text-muted">Approach</dt>
                <dd className="mt-3 font-display text-[clamp(1.4rem,2.2vw,2.1rem)] leading-snug font-medium">{project.approach}</dd>
              </div>
              <div className="lg:col-span-2">
                <dt className="text-muted">Tech</dt>
                <dd className="mt-4 flex flex-wrap gap-3">
                  {project.tech.map((t) => (
                    <span key={t} className="clay">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <Button data-flip variant="glass" onClick={flip}>
              <RotateCw size={17} aria-hidden />
              Back to the demo
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}

/** Full-screen cards that stack: each one settles back as the next slides over it. */
export function Projects() {
  const ref = useRef<HTMLDivElement>(null)
  const rich = useRich()

  useGSAP(
    () => {
      if (!rich) return
      const slots = gsap.utils.toArray<HTMLElement>('[data-slot]')
      slots.slice(0, -1).forEach((slot, i) => {
        gsap.to(slot.firstElementChild, {
          scale: 0.9,
          yPercent: -4,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: { trigger: slots[i + 1], start: 'top bottom', end: 'top top', scrub: true },
        })
      })
    },
    { scope: ref, dependencies: [rich], revertOnUpdate: true },
  )

  return (
    <Section id="projects" side="right" bare>
      <div className={`${gutters} pt-32 pb-16 md:pt-40`}>
        <SectionTitle id="projects">Projects</SectionTitle>
      </div>
      <div ref={ref} className={`${gutters} ${rich ? '' : 'space-y-8 pb-32'}`}>
        {projects.map((p) => (
          <div key={p.id} data-slot className={rich ? 'sticky top-0 flex h-svh items-center pb-20' : ''}>
            <div className="w-full">
              <ProjectCard project={p} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

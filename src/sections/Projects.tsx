import { Code2, ExternalLink, Play, Rotate3d, X } from 'lucide-react'
import { lazy, Suspense, useState, type ComponentType } from 'react'
import { Button, ButtonLink } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { projects } from '../data/content'
import { goToSection } from '../lib/scroll'
import { explore } from '../world/journey'
import { Section, Stop } from './Stop'

/** Small working demos for the projects that have one. */
const demos: Record<string, ComponentType> = {
  'smart-energy': lazy(() => import('../components/demos/EnergyDemo')),
  'campus-resources': lazy(() => import('../components/demos/CampusDemo')),
  'pawsitive-life': lazy(() => import('../components/demos/PetDemo')),
}

function Project({ project, index }: { project: (typeof projects)[number]; index: number }) {
  const [playing, setPlaying] = useState(false)
  const Demo = demos[project.id]
  return (
    <Stop id={`project-${project.id}`} card={index % 2 ? 'left' : 'right'} look="tag">
      <h3 className="text-[clamp(1.75rem,2.6vw,2.4rem)]">{project.name}</h3>
      <p className="mt-2 text-muted">
        {project.part}, {project.date}
      </p>
      <p className="mt-4 text-lg leading-relaxed max-sm:text-base">{project.description}</p>
      <ul aria-label="Built with" className="mt-4 flex flex-wrap gap-2">
        {project.tech.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-6 mb-2 flex flex-wrap gap-2.5">
        {project.live && (
          <ButtonLink variant="primary" href={project.live}>
            <ExternalLink size={17} aria-hidden /> Visit site
          </ButtonLink>
        )}
        <ButtonLink href={project.code}>
          <Code2 size={17} aria-hidden /> Code
        </ButtonLink>
        <Button variant="paper" className="needs-world" onClick={() => explore(project.id)}>
          <Rotate3d size={17} aria-hidden /> Look around
        </Button>
        {Demo && (
          <Button variant="paper" onClick={() => setPlaying(true)}>
            <Play size={17} aria-hidden /> Try a mini demo
          </Button>
        )}
      </div>
      {Demo && (
        <Modal
          open={playing}
          onClose={() => setPlaying(false)}
          label={`${project.name} demo`}
          className="sheet"
          motionProps={{
            initial: { opacity: 0, y: 40, scale: 0.96 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 20, scale: 0.98 },
            transition: { type: 'spring', stiffness: 260, damping: 28 },
          }}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <h3 className="text-2xl">{project.name}</h3>
            <button
              type="button"
              aria-label="Close demo"
              onClick={() => setPlaying(false)}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-edge hover:border-rose"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          <Suspense fallback={<div className="h-[26rem]" />}>
            <Demo />
          </Suspense>
        </Modal>
      )}
    </Stop>
  )
}

export function Projects() {
  return (
    <Section id="projects" label="Projects">
      <Stop card="left">
        <h2>Projects</h2>
        <p className="mt-3 text-lg text-muted">Every project has its own place on this street. Walk on, or go straight to one.</p>
        <ul className="mt-4 grid">
          {projects.map((p) => (
            <li key={p.id}>
              <a
                href={`#project-${p.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  goToSection(`project-${p.id}`)
                }}
                className="street-link"
              >
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </Stop>
      {projects.map((p, i) => (
        <Project key={p.id} project={p} index={i} />
      ))}
    </Section>
  )
}

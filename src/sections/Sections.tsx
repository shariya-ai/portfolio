import { Copy, Download, Sparkles } from 'lucide-react'
import { lazy, memo, Suspense, useEffect, useState } from 'react'
import { ContactForm } from '../components/contact/ContactForm'
import { Button, ButtonLink } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import {
  awards,
  certifications,
  education,
  experience,
  leadership,
  media,
  profile,
  skillGroups,
  spokenLanguages,
} from '../data/content'
import { toggleMotion, useReducedMotion } from '../lib/media'
import { goToSection } from '../lib/scroll'
import { copyEmail } from '../lib/toast'
import { pointing } from '../world/post'
import { Projects } from './Projects'
import { Section, Stop } from './Stop'

const BadmintonGame = lazy(() => import('../components/ui/BadmintonGame').then((m) => ({ default: m.BadmintonGame })))

function Role() {
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced) return
    const timer = setInterval(() => setI((n) => (n + 1) % profile.roles.length), 2800)
    return () => clearInterval(timer)
  }, [reduced])
  return (
    <>
      <p className="sr-only">{profile.roles.join(', ')}</p>
      <p aria-hidden key={reduced ? 'all' : i} className="role">
        {reduced ? profile.roles.join(', ') : profile.roles[i]}
      </p>
    </>
  )
}

function Home() {
  const reduced = useReducedMotion()
  return (
    <Section id="home" label="Home">
      <Stop card="low" look="bare">
        <h1 className="hero-name">{profile.name}</h1>
        <Role />
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button onClick={() => goToSection('about')}>Step through the gate</Button>
          <ButtonLink href={media.resume} download>
            <Download size={17} aria-hidden /> Download resume
          </ButtonLink>
          {reduced && (
            <Button variant="paper" onClick={toggleMotion}>
              <Sparkles size={17} aria-hidden /> Turn on motion
            </Button>
          )}
        </div>
      </Stop>
    </Section>
  )
}

function About() {
  return (
    <Section id="about" label="About">
      <Stop card="left">
        <h2>About</h2>
        <p className="mt-4 text-xl leading-relaxed max-sm:text-lg">{profile.summary}</p>
        <h3 className="mt-6 text-xl">Languages I speak</h3>
        <dl className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {spokenLanguages.map((l) => (
            <div key={l.name} className="flex justify-between gap-3 py-1">
              <dt>{l.name}</dt>
              <dd className="text-muted">{l.level}</dd>
            </div>
          ))}
        </dl>
      </Stop>
    </Section>
  )
}

const pointAt = (skill: string) => ({
  onPointerEnter: () => {
    pointing.skill = skill
  },
  onPointerLeave: () => {
    pointing.skill = ''
  },
})

function Skills() {
  return (
    <Section id="skills" label="Skills">
      <Stop card="right">
        <h2>Skills</h2>
        <p className="needs-world mt-2 text-muted max-lg:hidden">Each flower here is a skill. Point at one and it grows.</p>
        {skillGroups.map((g) => (
          <div key={g.name} className="mt-4">
            <h3 className="text-lg">{g.name}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="chip chip-live" {...pointAt(s)}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Stop>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" label="Experience">
      {experience.map((job, i) => (
        <Stop key={job.org} card={i ? 'right' : 'left'} look="ticket">
          {i === 0 && <h2 className="mb-5">Experience</h2>}
          <h3 className="text-3xl max-sm:text-2xl">{job.role}</h3>
          <p className="mt-1 text-lg text-rose">
            {job.org}, {job.place}
          </p>
          <p className="text-muted">{job.date}</p>
          <ul className="mt-4 grid gap-2 text-lg leading-relaxed max-sm:text-base">
            {job.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Stop>
      ))}
    </Section>
  )
}

function Certifications() {
  return (
    <Section id="certifications" label="Certifications">
      <Stop card="left">
        <h2>Certifications</h2>
        <ul className="mt-4 divide-y divide-edge">
          {certifications.map((c) => (
            <li key={c.name} className="flex items-baseline justify-between gap-5 py-2">
              <span className="font-medium">{c.name}</span>
              <span className="shrink-0 text-right text-sm text-muted">
                {c.issuer}
                <br />
                {c.date}
              </span>
            </li>
          ))}
        </ul>
      </Stop>
    </Section>
  )
}

function Achievements() {
  const [playing, setPlaying] = useState(false)
  return (
    <Section id="achievements" label="Achievements and leadership">
      <Stop card="right">
        <h2>Achievements and leadership</h2>
        <ul className="mt-4 grid gap-2">
          {awards.map((a) => (
            <li key={a.name} className="flex items-baseline gap-4">
              <span className="font-display text-2xl text-rose">{a.place}</span>
              <span className="grow font-medium">{a.name}</span>
              <span className="shrink-0 text-sm text-muted">{a.date}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 grid gap-3 border-t border-edge pt-4">
          {leadership.map((l) => (
            <li key={l.role}>
              <p className="font-medium">{l.role}</p>
              <p className="text-sm text-muted">{l.date}</p>
              {l.detail && <p className="mt-1">{l.detail}</p>}
            </li>
          ))}
        </ul>
        <Button className="mt-5" onClick={() => setPlaying(true)}>
          Play a rally
        </Button>
        <Modal
          open={playing}
          onClose={() => setPlaying(false)}
          label="Badminton rally"
          className="sheet"
          motionProps={{
            initial: { opacity: 0, y: 40 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: 20 },
            transition: { duration: 0.3 },
          }}
        >
          <Suspense fallback={<div className="h-[26rem]" />}>
            <BadmintonGame />
          </Suspense>
          <Button variant="paper" className="mt-4" onClick={() => setPlaying(false)}>
            Leave the court
          </Button>
        </Modal>
      </Stop>
    </Section>
  )
}

function Education() {
  return (
    <Section id="education" label="Education">
      <Stop card="left">
        <h2>Education</h2>
        {education.map((e, i) => (
          <div key={e.school} className={i ? 'mt-5 border-t border-edge pt-5' : 'mt-5'}>
            <h3 className="text-xl">{e.school}</h3>
            <p className="mt-1 text-muted">{[e.course, e.date].filter(Boolean).join(', ')}</p>
            <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
              {e.results.map((r) => (
                <div key={r.label}>
                  <dt className="text-sm text-muted">{r.label}</dt>
                  <dd className="font-display text-3xl text-rose">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </Stop>
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" label="Contact">
      <Stop card="right" look="letter">
        <h2>Write to me</h2>
        <p className="mt-2 mb-5 text-muted">Drop a letter in the box at the end of the pier.</p>
        <ContactForm />
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-edge pt-4">
          <button type="button" onClick={() => void copyEmail()} className="link inline-flex items-center gap-2">
            <Copy size={16} aria-hidden />
            <span className="sr-only">Copy email address: </span>
            {profile.email}
          </button>
          <a className="link" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="link" href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </Stop>
    </Section>
  )
}

/** Never changes, so loading progress does not redraw it. */
export const Sections = memo(function Sections() {
  return (
    <>
      <Home />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Certifications />
      <Achievements />
      <Education />
      <Contact />
    </>
  )
})

import { Button, ButtonLink } from '../components/ui/Button'
import {
  awards,
  certifications,
  education,
  experience,
  leadership,
  profile,
  projects,
  skillGroups,
  spokenLanguages,
} from '../data/content'
import { toggleMotion, useReducedMotion } from '../lib/media'
import { goToSection } from '../lib/scroll'
import { copyEmail } from '../lib/toast'
import { Section } from './Section'

/**
 * Phase 1: real content in the design system, without each section's signature
 * effect. Phases 2 to 4 replace these one by one.
 */
export function Sections() {
  const reduced = useReducedMotion()
  return (
    <>
      <Section id="home">
        <div className="flex min-h-[60svh] flex-col justify-center">
          <h1 id="home-title" className="text-[clamp(3.6rem,15vw,12rem)] leading-[0.94] font-semibold tracking-[-0.06em]">
            Syeda
            <br />
            Shariya
          </h1>
          <ul className="mt-10 text-lg text-muted md:text-xl">
            {profile.roles.map((role) => (
              <li key={role}>{role}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button onClick={() => goToSection('projects')}>Explore my work</Button>
            {reduced && (
              <Button variant="glass" onClick={toggleMotion}>
                Turn on motion
              </Button>
            )}
          </div>
        </div>
      </Section>

      <Section id="about" title="About" side="right">
        <p className="max-w-[32ch] font-display text-[clamp(1.6rem,3.6vw,2.9rem)] leading-tight tracking-tight">
          {profile.summary}
        </p>
      </Section>

      <Section id="skills" title="Skills">
        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
          {skillGroups.map((g) => (
            <div key={g.name}>
              <h3 className="mb-5 text-xl font-medium">{g.name}</h3>
              <ul className="flex flex-wrap gap-3">
                {g.items.map((s) => (
                  <li key={s} className="clay">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="mb-5 text-xl font-medium">Languages I speak</h3>
            <ul className="flex flex-wrap gap-3">
              {spokenLanguages.map((l) => (
                <li key={l.name} className="clay">
                  {l.name} ({l.level})
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="projects" title="Projects" side="right">
        <div className="space-y-8">
          {projects.map((p) => (
            <article key={p.id} className="glass rounded-[2rem] p-7 md:p-12">
              <h3 className="text-3xl font-semibold md:text-5xl">{p.name}</h3>
              <p className="mt-3 text-muted">{p.date}</p>
              <p className="mt-6 max-w-[52ch] text-lg">{p.description}</p>
              <p className="mt-6 text-violet-text">{p.tech.join(', ')}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="experience" title="Experience">
        <ol className="space-y-16">
          {experience.map((e) => (
            <li key={e.org} className="grid gap-4 md:grid-cols-[14rem_1fr]">
              <p className="pt-1 text-muted">{e.date}</p>
              <div>
                <h3 className="text-3xl font-semibold">{e.role}</h3>
                <p className="mt-2 text-cyan">
                  {e.org}, {e.place}
                </p>
                {e.points.map((point) => (
                  <p key={point} className="mt-4 max-w-[58ch]">
                    {point}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="certifications" title="Certifications" side="right">
        <ul className="divide-y divide-edge">
          {certifications.map((c) => (
            <li key={c.name} className="grid gap-x-8 py-5 md:grid-cols-[1fr_14rem_6rem]">
              <h3 className="text-xl font-medium">{c.name}</h3>
              <p className="text-muted">{c.issuer}</p>
              <p className="text-muted">{c.date}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="achievements" title="Achievements and leadership">
        <ul className="grid gap-6 md:grid-cols-3">
          {awards.map((a) => (
            <li key={a.name} className="glass rounded-3xl p-7">
              <p className="font-display text-5xl font-semibold text-lime">{a.place}</p>
              <h3 className="mt-8 text-xl font-medium">{a.name}</h3>
              <p className="mt-2 text-muted">{a.date}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-16 grid gap-10 md:grid-cols-2">
          {leadership.map((l) => (
            <li key={l.role}>
              <h3 className="text-2xl font-medium">{l.role}</h3>
              <p className="mt-2 text-muted">{l.date}</p>
              {l.detail && <p className="mt-4 max-w-[44ch]">{l.detail}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="education" title="Education" side="right">
        <div className="grid gap-6 md:grid-cols-2">
          {education.map((e) => (
            <article key={e.school} className="glass flex flex-col justify-between rounded-3xl p-8">
              <div>
                <h3 className="text-2xl font-medium">{e.school}</h3>
                <p className="mt-3 text-muted">
                  {e.course}
                  {e.date && `, ${e.date}`}
                </p>
              </div>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                {e.results.map((r) => (
                  <div key={r.label}>
                    <dt className="text-muted">{r.label}</dt>
                    <dd className="font-display text-4xl font-semibold">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </Section>

      <Section id="contact" title="Let’s plug in.">
        <div className="flex flex-wrap gap-4">
          <ButtonLink variant="primary" href={`mailto:${profile.email}`}>
            Email me
          </ButtonLink>
          <Button variant="glass" onClick={copyEmail}>
            Copy email address
          </Button>
          <ButtonLink href={profile.linkedin}>LinkedIn</ButtonLink>
          <ButtonLink href={profile.github}>GitHub</ButtonLink>
        </div>
      </Section>
    </>
  )
}

import { Tilt } from '../components/ui/Tilt'
import { education } from '../data/content'
import { Section } from './Section'

export function Education() {
  return (
    <Section id="education" title="Education" side="right">
      <div className="grid gap-6 md:grid-cols-2">
        {education.map((e) => (
          <Tilt key={e.school} className="h-full">
            <article className="glass flex h-full min-h-96 flex-col justify-between rounded-[2rem] p-8 md:p-10">
              <div>
                <h3 className="text-[clamp(1.5rem,2.4vw,2.2rem)] font-medium">{e.school}</h3>
                <p className="mt-4 text-lg text-muted">
                  {e.course}
                  {e.date && `, ${e.date}`}
                </p>
              </div>
              <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-5">
                {e.results.map((r) => (
                  <div key={r.label}>
                    <dt className="text-muted">{r.label}</dt>
                    <dd className="font-display text-5xl font-semibold tracking-tight">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </Tilt>
        ))}
      </div>
    </Section>
  )
}

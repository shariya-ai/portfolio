import { BadmintonGame } from '../components/ui/BadmintonGame'
import { DomeGallery } from '../components/ui/DomeGallery'
import { awards, leadership } from '../data/content'
import { gutters, Section, SectionTitle } from './Section'

export function Achievements() {
  return (
    <Section id="achievements" bare>
      <div className={`${gutters} pt-32 pb-10 md:pt-40`}>
        <SectionTitle id="achievements">Achievements and leadership</SectionTitle>
      </div>
      <DomeGallery />
      <div className={`${gutters} grid gap-14 pt-20 pb-32 lg:grid-cols-2`}>
        <div>
          <h3 className="sr-only">Awards</h3>
          <ul>
            {awards.map((a) => (
              <li key={a.name} className="flex items-baseline gap-6 border-b border-edge py-4">
                <span className="font-display text-2xl font-semibold text-lime">{a.place}</span>
                <span className="flex-1 text-lg font-medium">{a.name}</span>
                <span className="text-muted">{a.date}</span>
              </li>
            ))}
          </ul>
          <h3 className="sr-only">Leadership</h3>
          <ul className="mt-10 space-y-8">
            {leadership.map((l) => (
              <li key={l.role}>
                <h4 className="font-display text-xl font-medium">{l.role}</h4>
                <p className="mt-1 text-muted">{l.date}</p>
                {l.detail && <p className="mt-2 max-w-[48ch]">{l.detail}</p>}
              </li>
            ))}
          </ul>
        </div>
        <BadmintonGame />
      </div>
    </Section>
  )
}

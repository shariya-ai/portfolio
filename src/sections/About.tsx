import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'
import { Tilt } from '../components/ui/Tilt'
import { education, experience, media, profile, spokenLanguages } from '../data/content'
import { useRich } from '../lib/media'
import { gutters, Section, SectionTitle } from './Section'

function Photo() {
  return (
    <Tilt holo className="h-full">
      {media.photo ? (
        <img src={media.photo} alt={profile.name} loading="lazy" className="size-full rounded-[2rem] object-cover" />
      ) : (
        <div className="portrait glass-solid grid size-full place-items-center overflow-hidden rounded-[2rem]">
          <span aria-hidden className="font-display text-[7rem] leading-none font-semibold tracking-[-0.08em]">
            SS
          </span>
        </div>
      )}
    </Tilt>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="glass h-full rounded-3xl p-6">
      <h3 className="text-muted tracking-normal">{label}</h3>
      <p className="mt-2 font-display text-xl leading-snug font-medium">{children}</p>
    </div>
  )
}

const [degree] = education
const [job] = experience
const facts = [
  <Fact key="study" label="Studying">
    {degree.course} at {degree.school}
  </Fact>,
  <Fact key="work" label="Working as">
    {job.role}, {job.org}
  </Fact>,
  <Fact key="speak" label="Speaking">
    {spokenLanguages.map((l) => l.name).join(', ')}
  </Fact>,
]

/**
 * The camera flies through the energy core (see CoreStage) and comes out in a room
 * of floating glass, where the summary lights up word by word.
 */
export function About() {
  const ref = useRef<HTMLDivElement>(null)
  const rich = useRich()

  useGSAP(
    () => {
      if (!rich) return
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
        })
        .from('[data-title], [data-summary]', { opacity: 0, duration: 0.08 }, 0.24)
        .from('[data-float]', { z: -1600, opacity: 0, duration: 0.3, ease: 'power2.out', stagger: 0.035 }, 0.2)
        .fromTo('[data-word]', { opacity: 0.16 }, { opacity: 1, duration: 0.04, stagger: { amount: 0.4 } }, 0.42)
        .to('[data-room]', { z: 45, duration: 0.5 }, 0.5)
    },
    { scope: ref, dependencies: [rich], revertOnUpdate: true },
  )

  const words = profile.summary.split(' ').map((word, i) => (
    <span key={i} data-word>
      {word}{' '}
    </span>
  ))

  return (
    <Section id="about" side="right" bare>
      <div ref={ref} className={rich ? 'h-[340svh]' : ''}>
        {rich ? (
          <div className="sticky top-0 h-svh overflow-hidden [perspective:1100px]">
            <div data-room className={`${gutters} relative h-full [transform-style:preserve-3d]`}>
              <div data-title className="absolute top-[11%] left-28">
                <SectionTitle id="about">About</SectionTitle>
              </div>
              <p data-summary className="absolute top-[29%] left-28 w-[min(42rem,54%)] font-display text-[clamp(1.5rem,2.7vw,2.5rem)] leading-[1.22] font-medium tracking-tight">
                {words}
              </p>
              <div data-float className="absolute top-[12%] right-28 h-[42%] w-72">
                <Photo />
              </div>
              <div data-float className="absolute right-28 bottom-[17%] w-72">
                <Tilt>{facts[0]}</Tilt>
              </div>
              <div data-float className="absolute bottom-[15%] left-28 w-60">
                <Tilt>{facts[1]}</Tilt>
              </div>
              <div data-float className="absolute bottom-[13%] left-[22.5rem] w-64">
                <Tilt>{facts[2]}</Tilt>
              </div>
            </div>
          </div>
        ) : (
          <div className={`${gutters} py-32 md:py-40`}>
            <SectionTitle id="about">About</SectionTitle>
            <p className="mt-12 max-w-[34ch] font-display text-[clamp(1.5rem,3.4vw,2.4rem)] leading-tight font-medium tracking-tight">
              {profile.summary}
            </p>
            <div className="mt-14 grid gap-5 sm:grid-cols-2">
              <div className="h-80 sm:row-span-3 sm:h-full">
                <Photo />
              </div>
              {facts}
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

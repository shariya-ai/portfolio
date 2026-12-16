import { About } from './About'
import { Achievements } from './Achievements'
import { Certifications } from './Certifications'
import { Contact } from './Contact'
import { Education } from './Education'
import { Experience } from './Experience'
import { Hero } from './Hero'
import { Projects } from './Projects'
import { Skills } from './Skills'

export function Sections({ ready }: { ready: boolean }) {
  return (
    <>
      <Hero ready={ready} />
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
}

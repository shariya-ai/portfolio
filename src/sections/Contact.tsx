import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ContactForm } from '../components/contact/ContactForm'
import { PlugSocket } from '../components/contact/PlugSocket'
import { Button, ButtonLink } from '../components/ui/Button'
import { profile } from '../data/content'
import { useReducedMotion } from '../lib/media'
import { sound } from '../lib/sound'
import { copyEmail } from '../lib/toast'
import { Section } from './Section'

export function Contact() {
  const [connected, setConnected] = useState(false)
  const [surging, setSurging] = useState(false)
  const reduced = useReducedMotion()

  const connect = () => {
    setConnected(true)
    setSurging(!reduced)
    document.documentElement.dataset.grid = 'live'
    sound.powerUp()
  }

  return (
    <Section id="contact" title="Let’s plug in.">
      {surging && <div aria-hidden className="surge" onAnimationEnd={() => setSurging(false)} />}
      <PlugSocket connected={connected} onConnect={connect} />
      <AnimatePresence mode="wait" initial={false}>
        {connected ? (
          <motion.div key="form" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-8">
            <ContactForm />
          </motion.div>
        ) : (
          <motion.div key="prompt" exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-8 flex flex-wrap items-center gap-5">
            <p className="text-lg text-muted">Drag the plug into the socket to open the contact form, or</p>
            <Button onClick={connect}>Plug in for me</Button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-16 flex flex-wrap items-center gap-4 pb-10">
        <a href={`mailto:${profile.email}`} className="mr-2 font-display text-xl font-medium underline decoration-cyan underline-offset-8">
          {profile.email}
        </a>
        <Button variant="glass" onClick={copyEmail}>
          Copy email
        </Button>
        <ButtonLink href={profile.linkedin}>LinkedIn</ButtonLink>
        <ButtonLink href={profile.github}>GitHub</ButtonLink>
      </div>
    </Section>
  )
}

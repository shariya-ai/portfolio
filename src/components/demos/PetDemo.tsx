import { Bath, Bone, Droplets, Footprints, Stethoscope } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { sound } from '../../lib/sound'

const CARE = [
  { name: 'Feed', icon: Bone },
  { name: 'Water', icon: Droplets },
  { name: 'Walk', icon: Footprints },
  { name: 'Bath', icon: Bath },
  { name: 'Vet visit', icon: Stethoscope },
]

function Dog({ mood, hop }: { mood: number; hop: number }) {
  const happy = mood >= 0.6
  return (
    <motion.svg
      key={hop}
      viewBox="0 0 200 180"
      role="img"
      aria-label={happy ? 'A happy dog' : 'A dog waiting to be looked after'}
      className="h-full max-h-64 w-full"
      animate={hop ? { y: [0, -22, 0], rotate: [0, -3, 2, 0] } : {}}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <motion.path
        d="M146 128q34-4 32-38"
        fill="none"
        stroke="#e7a35f"
        strokeWidth="15"
        strokeLinecap="round"
        style={{ originX: '10%', originY: '100%' }}
        animate={happy ? { rotate: [0, 16, -6, 16, 0] } : { rotate: 20 }}
        transition={happy ? { duration: 0.7, repeat: 5 } : { duration: 0.3 }}
      />
      <ellipse cx="102" cy="140" rx="54" ry="36" fill="#f4bd7e" />
      <ellipse cx="102" cy="152" rx="32" ry="22" fill="#ffe3c2" />
      <motion.g animate={{ rotate: happy ? 0 : 5, y: happy ? 0 : 5 }}>
        <path d="M54 44q-26 6-20 48 14 8 24-14z" fill="#c9803f" />
        <path d="M146 44q26 6 20 48-14 8-24-14z" fill="#c9803f" />
        <circle cx="100" cy="72" r="50" fill="#f4bd7e" />
        <ellipse cx="100" cy="90" rx="27" ry="21" fill="#ffe3c2" />
        {happy ? (
          <path d="M72 66q8-11 16 0M112 66q8-11 16 0" fill="none" stroke="#33201a" strokeWidth="5" strokeLinecap="round" />
        ) : (
          <g fill="#33201a">
            <circle cx="80" cy="66" r="6" />
            <circle cx="120" cy="66" r="6" />
          </g>
        )}
        <ellipse cx="100" cy="80" rx="9" ry="6.5" fill="#33201a" />
        <path d={happy ? 'M86 92q14 16 28 0' : 'M90 98q10-5 20 0'} fill="none" stroke="#33201a" strokeWidth="4" strokeLinecap="round" />
        {happy && <path d="M94 99q6 17 13 0z" fill="#ff7f8f" />}
      </motion.g>
    </motion.svg>
  )
}

/** Clay pet-care board. Tick off care and the dog cheers up. */
export default function PetDemo() {
  const [done, setDone] = useState<string[]>([])
  const [hop, setHop] = useState(0)
  const mood = done.length / CARE.length

  const toggle = (name: string) => {
    const adding = !done.includes(name)
    setDone(adding ? [...done, name] : done.filter((d) => d !== name))
    if (adding) {
      setHop((h) => h + 1)
      sound.powerUp()
    } else sound.tap()
  }

  return (
    <div className="grid h-full content-center gap-5 sm:grid-cols-[1.1fr_1fr]">
      <div className="clay-panel flex flex-col justify-between rounded-[2.2rem] p-6">
        <div className="min-h-44 flex-1">
          <Dog mood={mood} hop={hop} />
        </div>
        <div
          role="progressbar"
          aria-label="Care done today"
          aria-valuenow={done.length}
          aria-valuemin={0}
          aria-valuemax={CARE.length}
          className="clay-well mt-5 h-6 overflow-hidden rounded-full p-1"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-sage"
            initial={false}
            animate={{ scaleX: mood }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          />
        </div>
        <p className="mt-3 text-center font-medium" aria-live="polite">
          {done.length === CARE.length ? 'All done. Good human.' : `${done.length} of ${CARE.length} done today`}
        </p>
      </div>
      <ul className="grid content-center gap-3">
        {CARE.map(({ name, icon: Icon }) => {
          const ticked = done.includes(name)
          return (
            <li key={name}>
              <motion.button
                type="button"
                aria-pressed={ticked}
                whileTap={{ scale: 0.94 }}
                onClick={() => toggle(name)}
                className={`flex min-h-14 w-full items-center gap-4 rounded-3xl px-5 text-left font-medium ${ticked ? 'clay-well text-muted' : 'clay-panel'}`}
              >
                <motion.span animate={{ rotate: ticked ? 360 : 0, scale: ticked ? 1.15 : 1 }} className="text-sage">
                  <Icon size={21} aria-hidden />
                </motion.span>
                <span className={ticked ? 'line-through' : ''}>{name}</span>
              </motion.button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

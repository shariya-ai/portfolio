import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../../data/content'
import { useReducedMotion } from '../../lib/media'

export function RotatingRole() {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduced) return
    const timer = setInterval(() => !document.hidden && setIndex((i) => (i + 1) % profile.roles.length), 2600)
    return () => clearInterval(timer)
  }, [reduced])

  if (reduced) {
    return (
      <ul>
        {profile.roles.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    )
  }
  return (
    <>
      <p className="sr-only">{profile.roles.join(', ')}</p>
      <div aria-hidden className="relative h-[1.5em] overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.p
            key={index}
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '-110%' }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            className="absolute inset-x-0 whitespace-nowrap"
          >
            {profile.roles[index]}
          </motion.p>
        </AnimatePresence>
      </div>
    </>
  )
}

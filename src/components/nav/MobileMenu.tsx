import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { sections } from '../../data/sections'
import { goToSection } from '../../lib/scroll'
import { Modal } from '../ui/Modal'

/** Full-screen menu that opens out of the dock. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const next = useRef<string | null>(null)
  return (
    <Modal
      open={open}
      onClose={onClose}
      onClosed={() => {
        if (next.current) goToSection(next.current)
        next.current = null
      }}
      label="Menu"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-bg text-fg"
      motionProps={{
        initial: { clipPath: 'circle(0% at 50% 96%)' },
        animate: { clipPath: 'circle(130% at 50% 96%)' },
        exit: { clipPath: 'circle(0% at 50% 96%)' },
        transition: { duration: 0.5, ease: [0.7, 0, 0.2, 1] },
      }}
    >
      <div className="flex min-h-full flex-col justify-between px-7 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <nav aria-label="Menu">
          <ul>
            {sections.map(({ id, label, icon: Icon }, i) => (
              <motion.li
                key={id}
                initial={{ opacity: 0, x: -28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.16 + i * 0.035, type: 'spring', stiffness: 260, damping: 26 }}
              >
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    next.current = id
                    onClose()
                  }}
                  className="flex items-center gap-5 py-2 font-display text-[clamp(1.7rem,5.6svh,2.6rem)] leading-tight font-medium tracking-tight active:text-cyan"
                >
                  <Icon size={22} aria-hidden className="text-cyan" />
                  {label}
                </a>
              </motion.li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={onClose}
          className="glass mt-6 flex h-14 items-center gap-3 self-center rounded-full px-6 font-medium active:scale-95"
        >
          <X size={20} aria-hidden />
          Close
        </button>
      </div>
    </Modal>
  )
}

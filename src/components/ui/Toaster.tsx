import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'
import { useToast } from '../../lib/toast'
import { useAlwaysOnTop } from '../../lib/topLayer'

export function Toaster() {
  const ref = useRef<HTMLDivElement>(null)
  const message = useToast()
  useAlwaysOnTop(ref)
  return (
    <div ref={ref} popover="manual" role="status" className="layer-top">
      <AnimatePresence>
        {message && (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: -24, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -24, x: '-50%' }}
            className="glass-solid absolute top-6 left-1/2 w-max max-w-[90vw] rounded-3xl px-5 py-3 font-medium text-fg"
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

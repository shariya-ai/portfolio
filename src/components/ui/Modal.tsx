import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { lockScroll, unlockScroll } from '../../lib/scroll'
import { announceOverlay } from '../../lib/topLayer'

interface Props {
  open: boolean
  onClose: () => void
  /** Runs once the dialog has gone and focus is back where it came from. */
  onClosed?: () => void
  label: string
  className?: string
  motionProps: Pick<HTMLMotionProps<'dialog'>, 'initial' | 'animate' | 'exit' | 'transition'>
  children: ReactNode
}

/** Native modal dialog (focus trap, Esc, inert page) with enter and exit motion. */
export function Modal({ open, onClosed, ...rest }: Props) {
  return (
    <AnimatePresence onExitComplete={() => setTimeout(() => onClosed?.())}>
      {open && <Dialog key="dialog" {...rest} />}
    </AnimatePresence>
  )
}

function Dialog({ onClose, label, className, motionProps, children }: Omit<Props, 'open' | 'onClosed'>) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    announceOverlay()
    lockScroll()
    return () => {
      dialog.close()
      unlockScroll()
    }
  }, [])

  return (
    <motion.dialog
      ref={ref}
      aria-label={label}
      data-lenis-prevent
      className={className}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => !ref.current?.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      {...motionProps}
    >
      {children}
    </motion.dialog>
  )
}

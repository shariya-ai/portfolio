import {
  autoUpdate,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
} from '@floating-ui/react'
import { useState, type ReactNode } from 'react'

/** Visual label for an icon control. The control itself must carry its accessible name. */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'top',
    middleware: [offset(16), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  })
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { move: false, mouseOnly: true }),
    useFocus(context),
    useDismiss(context),
  ])
  return (
    <>
      <span ref={refs.setReference} className="inline-flex" {...getReferenceProps()}>
        {children}
      </span>
      {open && (
        <span
          ref={refs.setFloating}
          aria-hidden
          style={floatingStyles}
          className="glass-solid pointer-events-none z-10 rounded-full px-3 py-1 text-sm whitespace-nowrap"
          {...getFloatingProps()}
        >
          {label}
        </span>
      )}
    </>
  )
}

import { useEffect, type RefObject } from 'react'

const EVENT = 'overlay-opened'

/** Modal dialogs sit in the browser's top layer; call this after opening one. */
export const announceOverlay = () => window.dispatchEvent(new Event(EVENT))

/** Keeps a popover above every dialog, including ones opened later. */
export function useAlwaysOnTop(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const raise = () => {
      const el = ref.current
      if (!el?.showPopover) return
      if (el.matches(':popover-open')) el.hidePopover()
      el.showPopover()
    }
    raise()
    window.addEventListener(EVENT, raise)
    return () => window.removeEventListener(EVENT, raise)
  }, [ref])
}

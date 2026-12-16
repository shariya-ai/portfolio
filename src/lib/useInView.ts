import { useEffect, useState, type RefObject } from 'react'

/** True while the element is on screen, so demos and loops can rest when it is not. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '0px'): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [ref, rootMargin])
  return inView
}

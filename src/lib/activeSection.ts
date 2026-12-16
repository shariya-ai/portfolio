import { useEffect, useState } from 'react'

/** Id of the section crossing the middle of the screen. */
export function useActiveSection(): string {
  const [active, setActive] = useState('home')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('[data-section]').forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])
  return active
}

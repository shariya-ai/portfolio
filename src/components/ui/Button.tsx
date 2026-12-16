import type { ComponentProps, PointerEvent } from 'react'
import { sound } from '../../lib/sound'

type Variant = 'primary' | 'glass'

const variants: Record<Variant, string> = {
  primary: 'bg-cyan text-on-accent hover:shadow-[0_0_36px_-6px_var(--cyan)]',
  glass: 'glass',
}
const base =
  'relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 font-medium ' +
  'transition duration-300 ease-surge active:scale-95 active:duration-75'

function press(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  const ripple = document.createElement('span')
  ripple.className = 'ripple'
  ripple.style.left = `${e.clientX - box.left}px`
  ripple.style.top = `${e.clientY - box.top}px`
  ripple.addEventListener('animationend', () => ripple.remove())
  e.currentTarget.append(ripple)
  sound.tap()
}

export function Button({ variant = 'primary', className = '', ...props }: ComponentProps<'button'> & { variant?: Variant }) {
  return <button type="button" onPointerDown={press} className={`${base} ${variants[variant]} ${className}`} {...props} />
}

export function ButtonLink({ variant = 'glass', className = '', ...props }: ComponentProps<'a'> & { variant?: Variant }) {
  const external = props.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
  return <a onPointerDown={press} className={`${base} ${variants[variant]} ${className}`} {...external} {...props} />
}

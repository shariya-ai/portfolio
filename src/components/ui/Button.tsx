import type { ComponentProps, PointerEvent } from 'react'
import { sound } from '../../lib/sound'

type Variant = 'primary' | 'paper'

const variants: Record<Variant, string> = {
  primary: 'bg-rose text-on-accent hover:bg-rose-deep',
  paper: 'border border-edge bg-panel hover:border-rose hover:text-rose',
}
const base =
  'relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-5 font-semibold ' +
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

export function ButtonLink({ variant = 'paper', className = '', ...props }: ComponentProps<'a'> & { variant?: Variant }) {
  const external = props.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
  return <a onPointerDown={press} className={`${base} ${variants[variant]} ${className}`} {...external} {...props} />
}

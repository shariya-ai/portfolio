import { Menu, Moon, Search, Sun, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import type { Overlay } from '../../App'
import { sections } from '../../data/sections'
import { useActiveSection } from '../../lib/activeSection'
import { goToSection } from '../../lib/scroll'
import { sound, useSoundEnabled } from '../../lib/sound'
import { toggleTheme, useTheme } from '../../lib/theme'
import { Tooltip } from '../ui/Tooltip'

const control =
  'relative grid size-11 place-items-center rounded-full text-muted transition duration-300 ease-surge ' +
  'hover:-translate-y-1 hover:text-fg active:translate-y-0 active:scale-90'

/** Current that runs round the dock's edge as the page scrolls. */
function ProgressEdge() {
  const ref = useRef<SVGRectElement>(null)
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      ref.current!.style.strokeDasharray = `${progress} 2`
      ref.current!.style.opacity = progress > 0.002 ? '1' : '0'
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])
  return (
    <svg aria-hidden className="pointer-events-none absolute -inset-px size-[calc(100%+2px)] overflow-visible">
      <rect ref={ref} width="100%" height="100%" rx="29" fill="none" stroke="var(--cyan)" strokeWidth="2" pathLength={1} />
    </svg>
  )
}

interface ControlProps {
  label: string
  onClick: (e: MouseEvent<HTMLButtonElement>) => void
  pressed?: boolean
  children: ReactNode
}

function Control({ label, onClick, pressed, children }: ControlProps) {
  return (
    <Tooltip label={label}>
      <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} className={control}>
        {children}
      </button>
    </Tooltip>
  )
}

export function Dock({ onOpen }: { onOpen: (overlay: Overlay) => void }) {
  const active = useActiveSection()
  const theme = useTheme()
  const soundOn = useSoundEnabled()
  const activeLabel = sections.find((s) => s.id === active)?.label

  return (
    <header className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center">
      <div className="glass pointer-events-auto relative flex items-center rounded-[30px] p-1.5">
        <ProgressEdge />
        <button
          type="button"
          onClick={() => onOpen('menu')}
          aria-haspopup="dialog"
          className="flex h-11 items-center gap-3 rounded-full px-4 font-medium active:scale-95 lg:hidden"
        >
          <Menu size={20} aria-hidden />
          <span className="sr-only">Open menu. Current section: </span>
          {activeLabel}
        </button>
        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <Tooltip label={label}>
                  <a
                    href={`#${id}`}
                    aria-label={label}
                    aria-current={active === id ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      sound.tap()
                      goToSection(id)
                    }}
                    className={`${control} ${active === id ? 'text-on-accent! hover:translate-y-0' : ''}`}
                  >
                    {active === id && (
                      <motion.span
                        layoutId="dock-active"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-1 rounded-full bg-cyan"
                      />
                    )}
                    <Icon size={19} aria-hidden className="relative" />
                  </a>
                </Tooltip>
              </li>
            ))}
          </ul>
        </nav>
        <span aria-hidden className="mx-1.5 h-6 w-px bg-edge" />
        <Control label="Search (Ctrl K)" onClick={() => onOpen('palette')}>
          <Search size={19} aria-hidden />
        </Control>
        <Control
          label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={(e) => toggleTheme(e.currentTarget)}
        >
          {theme === 'dark' ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
        </Control>
        <Control label="Sound" pressed={soundOn} onClick={sound.toggle}>
          {soundOn ? <Volume2 size={19} aria-hidden /> : <VolumeX size={19} aria-hidden />}
        </Control>
      </div>
    </header>
  )
}

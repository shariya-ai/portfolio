import { Copy, ExternalLink, Search, Sparkles, Store, SunMoon, Volume2, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { profile, projects } from '../../data/content'
import { sections } from '../../data/sections'
import { toggleMotion } from '../../lib/media'
import { goToSection } from '../../lib/scroll'
import { sound } from '../../lib/sound'
import { toggleTheme } from '../../lib/theme'
import { copyEmail } from '../../lib/toast'
import { Modal } from '../ui/Modal'

interface Command {
  id: string
  label: string
  icon: LucideIcon
  keywords: string
  run: () => void
}

const visit = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

const commands: Command[] = [
  ...sections.map((s) => ({ ...s, label: `Go to ${s.label}`, run: () => goToSection(s.id) })),
  ...projects.map((p) => ({
    id: p.id,
    label: p.name,
    icon: Store,
    keywords: `project ${p.tech.join(' ')}`,
    run: () => goToSection(`project-${p.id}`),
  })),
  { id: 'copy', label: 'Copy email address', icon: Copy, keywords: 'contact mail', run: () => void copyEmail() },
  { id: 'github', label: 'Open GitHub', icon: ExternalLink, keywords: 'code', run: () => visit(profile.github) },
  { id: 'linkedin', label: 'Open LinkedIn', icon: ExternalLink, keywords: 'social', run: () => visit(profile.linkedin) },
  { id: 'theme', label: 'Switch day or evening', icon: SunMoon, keywords: 'theme dark light mode', run: () => toggleTheme() },
  { id: 'motion', label: 'Turn motion on or off', icon: Sparkles, keywords: 'animation reduced', run: toggleMotion },
  { id: 'sound', label: 'Turn sound on or off', icon: Volume2, keywords: 'audio mute', run: sound.toggle },
]

const search = (query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return commands.filter((c) => words.every((w) => `${c.label} ${c.keywords}`.toLowerCase().includes(w)))
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pending = useRef<Command | null>(null)
  return (
    <Modal
      open={open}
      onClose={onClose}
      onClosed={() => {
        pending.current?.run()
        pending.current = null
      }}
      label="Jump to a section or run an action"
      className="glass-solid palette fixed inset-x-0 top-[12vh] mx-auto w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-3xl text-fg"
      motionProps={{
        initial: { opacity: 0, y: -18, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -10, scale: 0.98 },
        transition: { duration: 0.16 },
      }}
    >
      <PaletteBody
        onPick={(command) => {
          pending.current = command
          onClose()
        }}
      />
    </Modal>
  )
}

function PaletteBody({ onPick }: { onPick: (command: Command) => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const results = search(query)
  const selected = results[index]

  const move = (to: number) => {
    const next = (to + results.length) % results.length
    setIndex(next)
    document.getElementById(`cmd-${results[next].id}`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b border-edge px-5">
        <Search size={20} aria-hidden className="shrink-0 text-rose" />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls="cmd-list"
          aria-activedescendant={selected && `cmd-${selected.id}`}
          aria-label="Search sections and actions"
          placeholder="Where to?"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={(e) => {
            if (!results.length) return
            if (e.key === 'ArrowDown') move(index + 1)
            else if (e.key === 'ArrowUp') move(index - 1)
            else if (e.key === 'Enter' && !e.nativeEvent.isComposing) onPick(selected)
            else return
            e.preventDefault()
          }}
          className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-muted"
        />
      </div>
      <ul id="cmd-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
        {results.map((c, i) => (
          <li
            key={c.id}
            id={`cmd-${c.id}`}
            role="option"
            aria-selected={i === index}
            onPointerMove={() => setIndex(i)}
            onClick={() => onPick(c)}
            className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 ${i === index ? 'bg-rose text-on-accent' : ''}`}
          >
            <c.icon size={18} aria-hidden />
            {c.label}
          </li>
        ))}
      </ul>
      {!results.length && (
        <p role="status" className="px-6 pb-6 text-muted">
          Nothing matches “{query}”. Try a section name, like Projects.
        </p>
      )}
    </>
  )
}

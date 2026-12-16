import type { PointerEvent } from 'react'
import { skillGroups, spokenLanguages, tools } from '../data/content'
import { Section } from './Section'

// Bento spans on the 6-column grid, in the order of skillGroups.
const spans = ['lg:col-span-4', 'lg:col-span-2 lg:row-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3']

/** One listener lights every tile, so the glow spills across neighbouring edges. */
function spotlight(e: PointerEvent<HTMLDivElement>) {
  for (const tile of e.currentTarget.children as HTMLCollectionOf<HTMLElement>) {
    const b = tile.getBoundingClientRect()
    tile.style.setProperty('--mx', `${e.clientX - b.left}px`)
    tile.style.setProperty('--my', `${e.clientY - b.top}px`)
  }
}

function Tile({ name, items, className }: { name: string; items: readonly string[]; className: string }) {
  return (
    <div className={`bento rounded-[2rem] p-7 ${className}`}>
      <h3 className="mb-6 text-2xl font-medium">{name}</h3>
      <ul className="flex flex-wrap gap-3">
        {items.map((s) => (
          <li key={s} className="clay">
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ToolRow({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 gap-14 pr-14">
      {tools.map((t) => (
        <li key={t} className="font-display text-4xl font-medium whitespace-nowrap text-muted md:text-6xl">
          {t}
        </li>
      ))}
    </ul>
  )
}

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div onPointerMove={spotlight} className="bento-grid grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {skillGroups.map((g, i) => (
          <Tile key={g.name} name={g.name} items={g.items} className={spans[i]} />
        ))}
        <Tile
          name="Languages I speak"
          items={spokenLanguages.map((l) => `${l.name} (${l.level})`)}
          className="lg:col-span-3"
        />
      </div>
      <h3 className="sr-only">Tools</h3>
      <div className="marquee mt-16">
        <div className="marquee-track">
          <ToolRow />
          <ToolRow hidden />
        </div>
      </div>
    </Section>
  )
}

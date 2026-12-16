/** Geometry for the current line: a circuit-board trace that visits each section's node. */

export interface Point {
  x: number
  y: number
}

/** A node plus the empty band above its section, where the trace may cross the page. */
export interface Stop extends Point {
  gapTop: number
}

export interface Trace {
  points: Point[]
  /** Cumulative length at each point. */
  lengths: number[]
  total: number
}

const CHAMFER = 28

export function buildTrace(stops: Stop[], endY: number): Trace {
  const points: Point[] = []
  stops.forEach((stop, i) => {
    const prev = stops[i - 1]
    if (prev && Math.abs(prev.x - stop.x) > 1) {
      const dir = Math.sign(stop.x - prev.x)
      const c = Math.min(CHAMFER, Math.abs(stop.x - prev.x) / 2)
      points.push(
        { x: prev.x, y: stop.gapTop },
        { x: prev.x + dir * c, y: stop.gapTop + c },
        { x: stop.x - dir * c, y: stop.gapTop + c },
        { x: stop.x, y: stop.gapTop + c * 2 },
      )
    }
    points.push({ x: stop.x, y: stop.y })
  })
  const last = points[points.length - 1]
  if (last && endY > last.y) points.push({ x: last.x, y: endY })

  const lengths = [0]
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y))
  }
  return { points, lengths, total: lengths[lengths.length - 1] ?? 0 }
}

export interface Leg {
  from: Point
  to: Point
  start: number
  length: number
}

/**
 * The trace as short straight legs. Browsers repaint a shape's whole bounding box when
 * it changes, so one page-long path would repaint the page on every scroll step.
 */
export function toLegs(trace: Trace, maxLength = 240): Leg[] {
  const legs: Leg[] = []
  for (let i = 1; i < trace.points.length; i++) {
    const start = trace.lengths[i - 1]
    const span = trace.lengths[i] - start
    const pieces = Math.ceil(span / maxLength)
    for (let k = 0; k < pieces; k++) {
      const a = start + (span * k) / pieces
      const b = start + (span * (k + 1)) / pieces
      legs.push({ from: pointAtLength(trace, a), to: pointAtLength(trace, b), start: a, length: b - a })
    }
  }
  return legs
}

export const toSvgPath = ({ points }: Trace) =>
  points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')

/** Trace length reached once the line has come down to `y`. */
export function lengthAtY({ points, lengths, total }: Trace, y: number): number {
  if (!points.length || y <= points[0].y) return 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    if (y < b.y) return lengths[i - 1] + ((y - a.y) / (b.y - a.y)) * (lengths[i] - lengths[i - 1])
  }
  return total
}

export function pointAtLength({ points, lengths }: Trace, length: number): Point {
  if (!points.length) return { x: 0, y: 0 }
  for (let i = 1; i < points.length; i++) {
    if (length <= lengths[i]) {
      const span = lengths[i] - lengths[i - 1] || 1
      const t = Math.max(0, (length - lengths[i - 1]) / span)
      const a = points[i - 1]
      const b = points[i]
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    }
  }
  return points[points.length - 1]
}

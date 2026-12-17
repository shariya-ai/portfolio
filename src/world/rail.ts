/** One camera pose on the journey. `t` is journey time: stop 0 starts at 0, stop 1 at 1, and so on. */
export interface Pose {
  t: number
  /** Where the camera is. */
  at: [number, number, number]
  /** What it looks at. */
  to: [number, number, number]
  /** -1 puts the subject in the left half of the screen, 1 in the right half. */
  side: number
  /** Vertical field of view in degrees on a wide screen. */
  fov: number
}

export type Sample = [x: number, y: number, z: number, lx: number, ly: number, lz: number, side: number, fov: number]

const flat = (p: Pose): Sample => [...p.at, ...p.to, p.side, p.fov]

/**
 * Builds a smooth path through the poses. Tangents are limited per channel (monotone cubic),
 * so the camera never swings past a pose and into a wall.
 */
export function buildRail(poses: Pose[]) {
  const ts = poses.map((p) => p.t)
  const values = poses.map(flat)
  const slopes = values.map((_, i) =>
    values[0].map((_, c) => {
      if (i === 0 || i === values.length - 1) return 0
      const before = (values[i][c] - values[i - 1][c]) / (ts[i] - ts[i - 1])
      const after = (values[i + 1][c] - values[i][c]) / (ts[i + 1] - ts[i])
      return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
    }),
  )
  return (t: number, out: number[] = []): number[] => {
    const time = Math.min(ts[ts.length - 1], Math.max(ts[0], t))
    let i = 0
    while (i < ts.length - 2 && time > ts[i + 1]) i++
    const span = ts[i + 1] - ts[i]
    const u = (time - ts[i]) / span
    const u2 = u * u
    const u3 = u2 * u
    for (let c = 0; c < 8; c++) {
      out[c] =
        (2 * u3 - 3 * u2 + 1) * values[i][c] +
        (u3 - 2 * u2 + u) * span * slopes[i][c] +
        (3 * u2 - 2 * u3) * values[i + 1][c] +
        (u3 - u2) * span * slopes[i + 1][c]
    }
    return out
  }
}

export interface Dwell {
  start: number
  end: number
}

/** Share of each unit of journey time spent at a stop; the rest is travel to the next one. */
export const STAY = 0.5

/** Turns a scroll position into journey time, given the scroll range of every stop. */
export function scrollToTime(dwells: Dwell[], y: number): number {
  if (!dwells.length || y <= dwells[0].start) return 0
  for (let i = 0; i < dwells.length; i++) {
    const { start, end } = dwells[i]
    if (y <= end) return i + (STAY * (y - start)) / Math.max(1, end - start)
    const next = dwells[i + 1]
    if (next && y < next.start) return i + STAY + ((1 - STAY) * (y - end)) / (next.start - end)
  }
  return dwells.length - 1 + STAY
}

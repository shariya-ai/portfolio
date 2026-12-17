import { describe, expect, it } from 'vitest'
import { buildRail, scrollToTime, STAY, type Pose } from './rail'
import { poses, stops } from './route'

const pose = (t: number, x: number): Pose => ({ t, at: [x, 0, 0], to: [0, 0, 0], side: 0, fov: 40 })

describe('rail', () => {
  const rail = buildRail([pose(0, 0), pose(1, 10), pose(2, 10), pose(3, 4)])
  it('passes through every pose and holds at the ends', () => {
    expect(rail(1)[0]).toBeCloseTo(10)
    expect(rail(3)[0]).toBeCloseTo(4)
    expect(rail(-5)[0]).toBe(0)
    expect(rail(99)[0]).toBeCloseTo(4)
  })
  it('never overshoots a pose', () => {
    for (let t = 0; t <= 3; t += 0.01) {
      expect(rail(t)[0]).toBeGreaterThanOrEqual(0)
      expect(rail(t)[0]).toBeLessThanOrEqual(10.0001)
    }
  })
})

describe('scrollToTime', () => {
  const dwells = [
    { start: 0, end: 100 },
    { start: 300, end: 400 },
  ]
  it('spends half of each unit at the stop and half travelling', () => {
    expect(scrollToTime(dwells, 0)).toBe(0)
    expect(scrollToTime(dwells, 100)).toBe(STAY)
    expect(scrollToTime(dwells, 200)).toBeCloseTo(0.75)
    expect(scrollToTime(dwells, 300)).toBe(1)
    expect(scrollToTime(dwells, 9999)).toBe(1 + STAY)
  })
  it('never runs backwards as the page scrolls down', () => {
    let last = -1
    for (let y = 0; y < 500; y += 5) {
      const t = scrollToTime(dwells, y)
      expect(t).toBeGreaterThanOrEqual(last)
      last = t
    }
  })
})

describe('route', () => {
  it('has poses in order, covering every stop', () => {
    poses.forEach((p, i) => i && expect(p.t).toBeGreaterThan(poses[i - 1].t))
    expect(poses[0].t).toBe(0)
    expect(poses[poses.length - 1].t).toBe(stops.length - 1 + STAY)
  })
})

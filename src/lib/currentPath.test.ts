import { describe, expect, it } from 'vitest'
import { buildTrace, lengthAtY, pointAtLength, toLegs, toSvgPath } from './currentPath'

const stops = [
  { x: 20, y: 100, gapTop: 0 },
  { x: 500, y: 1000, gapTop: 800 },
]

describe('current trace', () => {
  it('visits every node and runs to the end', () => {
    const { points } = buildTrace(stops, 1500)
    expect(points).toContainEqual({ x: 20, y: 100 })
    expect(points).toContainEqual({ x: 500, y: 1000 })
    expect(points.at(-1)).toEqual({ x: 500, y: 1500 })
  })

  it('only crosses the page inside the gap above a section', () => {
    const { points } = buildTrace(stops, 1500)
    points.slice(1).forEach((p, i) => {
      if (p.x !== points[i].x) {
        expect(points[i].y).toBeGreaterThanOrEqual(800)
        expect(p.y).toBeLessThanOrEqual(856)
      }
    })
  })

  it('maps y to a length that never goes backwards and lands back on y', () => {
    const trace = buildTrace(stops, 1500)
    let prev = -1
    for (let y = 100; y <= 1500; y += 7) {
      const l = lengthAtY(trace, y)
      expect(l).toBeGreaterThanOrEqual(prev)
      expect(pointAtLength(trace, l).y).toBeCloseTo(y, 3)
      prev = l
    }
    expect(lengthAtY(trace, 0)).toBe(0)
    expect(lengthAtY(trace, 9999)).toBe(trace.total)
  })

  it('splits into short legs that join up and cover the whole trace', () => {
    const trace = buildTrace(stops, 1500)
    const legs = toLegs(trace, 100)
    legs.forEach((leg, i) => {
      expect(leg.length).toBeLessThanOrEqual(100.001)
      if (i) expect(leg.start).toBeCloseTo(legs[i - 1].start + legs[i - 1].length, 5)
    })
    expect(legs.reduce((sum, l) => sum + l.length, 0)).toBeCloseTo(trace.total, 5)
  })

  it('handles an empty page', () => {
    const trace = buildTrace([], 0)
    expect(toSvgPath(trace)).toBe('')
    expect(lengthAtY(trace, 10)).toBe(0)
  })
})

import { projects } from '../data/content'
import { STAY, type Pose } from './rail'

type V3 = [number, number, number]

/** Where each project stands along the street. */
export const plots = projects.map((p, i) => ({
  id: p.id,
  side: i % 2 ? 1 : -1,
  x: (i % 2 ? 1 : -1) * 8.2,
  z: -86 - i * 15,
}))
export const STREET_END = plots[plots.length - 1].z - 8

const PLAZA = STREET_END - 16
export const places = {
  roomFront: -18,
  roomBack: -29,
  greenhouse: -47,
  balloons: [
    { x: 4.2, y: 12, z: PLAZA },
    { x: -4.4, y: 22, z: PLAZA - 16 },
  ],
  line: { y: 31, z: PLAZA - 36 },
  court: { y: 18, z: PLAZA - 66 },
  campus: PLAZA - 108,
  pier: PLAZA - 146,
}

interface Stop {
  id: string
  /** Pose on arriving, and after drifting in closer while the visitor reads. */
  arrive: [at: V3, to: V3]
  leave: [at: V3, to: V3]
  side: number
  fov?: number
  /** Extra poses on the way to the next stop, evenly spaced. */
  via?: [at: V3, to: V3, fov?: number][]
  /** 0 is bright day, 1 is starry night. */
  night: number
  sky: [top: string, horizon: string]
  /** Centre of the thing to look around, and how far away to stand. */
  focus: [V3, number]
}

const { balloons, line, court, campus, pier, greenhouse } = places

export const stops: Stop[] = [
  {
    id: 'home',
    arrive: [[0, 2.6, 21], [0, 5, 0]],
    leave: [[0, 2.5, 16], [0, 4.6, 0]],
    side: 0,
    fov: 42,
    via: [
      [[0, 2.1, 4], [0, 2.1, -10], 52],
      [[0, 2.1, -9], [0, 2, -20], 46],
      [[0.2, 2.1, -15.6], [0.4, 1.8, -27], 46],
    ],
    night: 0,
    sky: ['#f4b6cf', '#ffeadf'],
    focus: [[0, 5.5, 0], 17],
  },
  {
    id: 'about',
    arrive: [[-0.6, 2.35, -19.2], [1.9, 1.75, -28]],
    leave: [[0.1, 2.15, -21.2], [2.1, 1.65, -28]],
    side: 1,
    fov: 48,
    via: [
      [[-2.6, 2, -25], [-3.6, 2, -32]],
      [[-3.6, 2, -30.5], [-2.2, 2.4, -46], 50],
      [[-2, 2.6, -33.4], [-0.4, 2.2, -47], 50],
    ],
    night: 0,
    sky: ['#f6bfd2', '#ffeee0'],
    focus: [[1.8, 1.4, -27], 6.2],
  },
  {
    id: 'skills',
    arrive: [[-0.5, 3.1, -38.9], [-0.5, 1.6, greenhouse]],
    leave: [[-0.3, 2.8, -40.2], [-0.4, 1.5, greenhouse]],
    side: -1,
    fov: 50,
    via: [
      [[5.2, 2.5, -45.5], [3, 2.2, -58], 52],
      [[2, 3, -58], [0, 3, -75], 48],
    ],
    night: 0,
    sky: ['#f8c9c9', '#fff1d8'],
    focus: [[0, 1.6, greenhouse], 7.5],
  },
  {
    id: 'projects',
    arrive: [[0, 7.5, -63], [0, 2.4, -92]],
    leave: [[0, 4.6, -69], [0, 2.4, -94]],
    side: 0.55,
    fov: 44,
    via: [[[0, 3.2, -76], [-3, 2.2, -92]]],
    night: 0,
    sky: ['#f9c4b8', '#fff0d2'],
    focus: [[0, 2, -88], 18],
  },
  ...plots.map<Stop>(({ id, side, x, z }, i) => {
    const day = i / (plots.length - 1)
    return {
      id,
      arrive: [[-side * 2.2, 3.5, z + 6.2], [x, 2, z]],
      leave: [[side * 0.9, 2.9, z + 3.9], [x, 1.9, z]],
      side,
      fov: 42,
      via:
        i < plots.length - 1
          ? [[[side * 0.2, 2.8, z - 3.6], [-side * 1.5, 2.3, z - 17], 48]]
          : [[[0.5, 4, z - 4], [4, 11, PLAZA], 50]],
      night: day * 0.18,
      sky: day < 0.5 ? ['#f9bfb4', '#fff0cf'] : ['#f3a9b8', '#ffe2bf'],
      focus: [[x, 2, z], 8.4],
    }
  }),
  ...balloons.map<Stop>((b, i) => {
    const side = i ? -1 : 1
    return {
      id: `experience-${i}`,
      arrive: [[-side * 3.4, b.y + 2.6, b.z + 15], [b.x, b.y + 1.5, b.z]],
      leave: [[-side * 2, b.y + 2.2, b.z + 12.5], [b.x, b.y + 1.4, b.z]],
      side,
      fov: 42,
      via: i ? [[[3, 28, b.z + 3], [-3, line.y - 1, line.z], 46], [[-1, line.y, line.z + 13], [-5, line.y - 0.5, line.z]]] : [[[2.5, b.y + 7, b.z + 5], [-3, 22, b.z - 14], 50]],
      night: 0.22 + i * 0.08,
      sky: ['#d98fc0', '#ffcfae'],
      focus: [[b.x, b.y + 2.6, b.z], 10],
    }
  }),
  {
    id: 'certifications',
    arrive: [[-5.4, line.y + 0.4, line.z + 8.6], [-4.4, line.y - 0.4, line.z]],
    leave: [[5.2, line.y + 0.3, line.z + 8.2], [5, line.y - 0.4, line.z]],
    side: 1,
    fov: 40,
    via: [[[9, line.y - 1, line.z - 4], [1, court.y + 2, court.z], 50]],
    night: 0.36,
    sky: ['#b58ad6', '#ffc3c0'],
    focus: [[0, line.y - 0.4, line.z], 11],
  },
  {
    id: 'achievements',
    arrive: [[5.5, court.y + 6.4, court.z + 14], [0, court.y + 0.5, court.z + 1.5]],
    leave: [[3.4, court.y + 4, court.z + 12.4], [0, court.y + 0.7, court.z + 2]],
    side: -1,
    fov: 44,
    via: [[[13, court.y + 5, court.z + 4], [2, 8, campus], 50], [[8, court.y - 6, court.z - 12], [0, 6, campus], 48]],
    night: 0.5,
    sky: ['#9b7fd6', '#f7b4cf'],
    focus: [[0, court.y + 1.4, court.z], 13],
  },
  {
    id: 'education',
    arrive: [[-6.5, 5.6, campus + 31], [0, 4.4, campus]],
    leave: [[-4.4, 4.2, campus + 25], [0, 4, campus]],
    side: 1,
    fov: 42,
    via: [
      [[12.5, 6, campus + 18], [6, 4, campus - 10], 48],
      [[14.5, 4.6, campus + 2], [9, 3, pier], 48],
      [[10.5, 3.6, campus - 14], [0, 2, pier], 46],
    ],
    night: 0.72,
    sky: ['#6f62bd', '#e3a3cf'],
    focus: [[0, 4, campus], 19],
  },
  {
    id: 'contact',
    arrive: [[3.6, 3.1, pier + 10.5], [0, 2.2, pier]],
    leave: [[2.6, 2.7, pier + 8], [0, 2, pier]],
    side: -1,
    fov: 44,
    night: 1,
    sky: ['#2b2a66', '#b587c9'],
    focus: [[0, 1.8, pier], 8],
  },
]

export const poses: Pose[] = stops.flatMap((s, i) => {
  const fov = s.fov ?? 42
  const next = stops[i + 1]
  const via = s.via ?? []
  return [
    { t: i, at: s.arrive[0], to: s.arrive[1], side: s.side, fov },
    { t: i + STAY, at: s.leave[0], to: s.leave[1], side: s.side, fov: fov - 3 },
    ...via.map(([at, to, wide], k): Pose => {
      const u = (k + 1) / (via.length + 1)
      return { t: i + STAY + (1 - STAY) * u, at, to, side: 0.25 * (s.side * (1 - u) + next.side * u), fov: wide ?? fov + 4 }
    }),
  ]
})

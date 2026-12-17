import * as THREE from 'three'
import { projects } from '../../data/content'
import { arch, C, heart, Kit, label, paint, seeded, write, type Place } from '../kit'
import { plots } from '../route'

const { PI, sin, cos } = Math

type Model = { parts: THREE.Object3D[]; tick?: (time: number) => void }

const gable = (w: number, h: number) => new THREE.Shape().moveTo(-w / 2, 0).lineTo(0, h).lineTo(w / 2, 0).closePath()

const pane = (k: Kit, x: number, y: number, z: number, w = 0.6, h = 0.8) => {
  k.box(w + 0.16, h + 0.16, 0.08, C.milk, { x, y: y - 0.08, z })
  k.box(w, h, 0.06, C.light, { x, y, z: z + 0.04, mat: 'glow' }, 0.02)
  k.box(0.04, h, 0.05, C.milk, { x, y, z: z + 0.07 }, 0.01)
  k.box(w, 0.04, 0.05, C.milk, { x, y: y + h / 2, z: z + 0.07 }, 0.01)
}

/** A home with solar panels, a windmill and a power meter. */
function energy(): Model {
  const home = paint((k) => {
    k.box(2.9, 2, 2.3, C.blush, { x: 0.5 }, 0.1)
    k.slab(gable(3.5, 1.4), 2.6, C.berry, { x: 0.5, y: 2 }, 0.08)
    k.box(0.75, 1.3, 0.1, C.iris, { x: 0.5, z: 1.17 })
    k.ball(0.05, C.gold, { x: 0.75, y: 0.65, z: 1.25, mat: 'gold' }, 8)
    pane(k, -0.45, 0.75, 1.17)
    pane(k, 1.45, 0.75, 1.17)
    k.cyl(0.32, 0.32, 0.1, C.light, { x: 0.5, y: 2.6, z: 1.33, rx: PI / 2, mat: 'glow' })
    // Solar panels follow the roof slope.
    for (const s of [-1, 1]) k.at({ x: 0.5 + s * 0.9, y: 2.82, rz: -s * 0.675 }, () => {
      k.box(1.5, 0.08, 1.9, C.milk)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(0.42, 0.03, 0.4, '#6f7fd0', { x: (i - 1) * 0.47, y: 0.07, z: (j - 1.5) * 0.45, mat: 'gloss' }, 0.01)
    })
    k.cyl(0.1, 0.2, 3.7, C.milk, { x: -2.3, z: -0.4 })
    // Meter ring with a bulb
    k.cyl(0.5, 0.56, 0.25, C.milk, { x: -1.9, z: 1.5 })
    k.cyl(0.18, 0.22, 0.28, C.gold, { x: -1.9, y: 0.25, z: 1.5, mat: 'gold' })
    k.ball(0.42, C.light, { x: -1.9, y: 0.92, z: 1.5, mat: 'glow' })
    k.tube([[-1.5, 0.15, 1.5], [-1, 0.06, 1.7], [-0.4, 0.06, 1.5], [-0.2, 0.2, 1.2]], 0.035, C.plum)
    for (let i = 0; i < 6; i++) k.ball(0.2, i % 2 ? C.leaf : C.rose, { x: 1.2 + i * 0.17, y: 0.15, z: 1.5 + (i % 2) * 0.12 }, 8)
  })
  const blades = paint((k) => {
    for (let i = 0; i < 4; i++) k.at({ rz: (i * PI) / 2 }, () => k.box(0.34, 1.35, 0.06, i % 2 ? C.lilac : C.butter, { y: 0.15, x: 0.08, ry: 0.25 }, 0.03))
    k.ball(0.17, C.gold, { mat: 'gold' })
  })
  blades.position.set(-2.3, 3.6, -0.1)
  const sparks = Array.from({ length: 5 }, () => paint((k) => k.ball(0.07, '#ffd76a', { mat: 'glow' }, 8)))
  const wire = new THREE.CatmullRomCurve3([[-2.3, 3.2, -0.3], [-1.6, 2.9, 0], [-0.9, 2.6, 0.3], [-0.2, 2.3, 1.2]].map((p) => new THREE.Vector3(...p)))
  const cable = paint((k) => k.add(new THREE.TubeGeometry(wire, 24, 0.022, 6), C.plum))
  return {
    parts: [home, cable, blades, ...sparks],
    tick: (t) => {
      blades.rotation.z = -t * 1.1
      sparks.forEach((s, i) => wire.getPoint((t * 0.3 + i / 5) % 1, s.position))
    },
  }
}

/** Setu means bridge: food travels across it from a kitchen to a community home. */
function bridge(): Model {
  const deck = (x: number) => 1.15 * (1 - (x / 2.3) ** 2) + 0.35
  const base = paint((k) => {
    k.box(6, 0.08, 1.5, '#a8d8e8', { y: 0.02, mat: 'gloss' }, 0.02)
    for (let i = 0; i < 17; i++) {
      const x = -2.4 + i * 0.3
      k.box(0.32, 0.14, 1.5, i % 2 ? C.milk : C.blush, { x, y: Math.max(0.15, deck(x) - 0.14), rz: -x * 0.42 }, 0.03)
      if (i % 2 === 0) for (const z of [-0.68, 0.68]) k.cyl(0.04, 0.04, 0.55, C.milk, { x, y: Math.max(0.15, deck(x)), z }, 8)
    }
    for (const z of [-0.68, 0.68]) k.tube([-2.4, -1.2, 0, 1.2, 2.4].map((x) => [x, Math.max(0.15, deck(x)) + 0.55, z]), 0.05, C.rose)
    // Kitchen stall
    k.at({ x: -2.75, z: -0.9, ry: 0.5 }, () => {
      k.box(1.5, 1, 1.1, C.peach)
      k.box(1.6, 0.1, 1.3, C.milk, { y: 1 })
      for (const x of [-0.7, 0.7]) k.cyl(0.04, 0.04, 1.1, C.gold, { x, y: 1, z: 0.5, mat: 'gold' }, 8)
      for (let i = 0; i < 6; i++) k.box(0.28, 0.07, 1.35, i % 2 ? C.milk : C.rose, { x: (i - 2.5) * 0.28, y: 2.1, rx: 0.28 })
      for (let i = 0; i < 3; i++) k.ball(0.15, [C.honey, C.coral, C.sage][i], { x: (i - 1) * 0.4, y: 1.2, z: 0.2 }, 10)
    })
    // Community home
    k.at({ x: 2.75, z: -0.9, ry: -0.5 }, () => {
      k.box(1.5, 1.35, 1.2, C.lilac)
      k.slab(gable(1.9, 0.85), 1.5, C.iris, { y: 1.35 }, 0.06)
      k.slab(arch(0.5, 0.95), 0.1, C.milk, { z: 0.62 }, 0.01)
      k.slab(heart(0.18), 0.08, C.rose, { y: 1.7, z: 0.8 }, 0.02)
      for (const x of [-0.5, 0.5]) k.box(0.28, 0.35, 0.06, C.light, { x, y: 0.6, z: 0.62, mat: 'glow' }, 0.02)
    })
    for (const [x, z] of [[-1.6, 1.3], [1.6, 1.3], [0.2, 1.35]]) {
      k.ball(0.28, C.leaf, { x, y: 0.2, z }, 9)
      k.blossom(0.15, C.milk, { x, y: 0.42, z: z + 0.16 })
    }
  })
  const love = paint((k) => k.slab(heart(0.62), 0.42, C.rose, { mat: 'gloss' }, 0.16))
  love.position.set(0, 3.3, 0)
  const baskets = [0, 1, 2].map((i) =>
    paint((k) => {
      k.cyl(0.22, 0.16, 0.2, C.wood, {}, 14)
      k.ring(0.2, 0.02, C.wood, { y: 0.2 }, PI)
      k.ball(0.11, [C.coral, C.honey, C.sage][i], { x: -0.07, y: 0.24 }, 8)
      k.ball(0.1, C.butter, { x: 0.08, y: 0.23 }, 8)
    }),
  )
  return {
    parts: [base, love, ...baskets],
    tick: (t) => {
      love.position.y = 3.1 + sin(t * 1.2) * 0.12
      love.rotation.y = sin(t * 0.6) * 0.5
      baskets.forEach((b, i) => {
        const x = -2.2 + ((t * 0.09 + i / 3) % 1) * 4.4
        b.position.set(x, deck(x) + 0.04, 0)
        b.rotation.z = -x * 0.4
      })
    },
  }
}

/** A library growing out of an open book. */
function library(): Model {
  const r = seeded(17)
  const tones = [C.rose, C.lilac, C.butter, C.sage, C.coral, C.iris, C.blush]
  const base = paint((k) => {
    for (const s of [-1, 1]) {
      const page = new THREE.Shape().moveTo(0, 0).bezierCurveTo(0.6, 0.42, 1.6, 0.4, 2.7, 0.08).lineTo(2.7, 0).lineTo(0, -0.12).closePath()
      k.at({ y: 0.22, z: 0.6, s: [s, 1, 1], rx: 0.1 }, () => k.slab(page, 3, '#fffafa', {}, 0.02))
      k.box(2.9, 0.12, 3.3, C.berry, { x: s * 1.45, z: 0.6, y: 0.02 })
      for (let l = 0; l < 5; l++) k.box(1.6, 0.012, 0.05, '#e6c3d2', { x: s * 1.45, y: 0.66 - l * 0.035, z: 0.7 + l * 0.3, rx: 0.1 }, 0.003)
    }
    const shelf = (x: number, levels: number) => {
      k.box(1.7, levels * 0.8 + 0.1, 0.1, C.wood, { x, y: 0.5, z: -1.15 })
      for (const s of [-0.85, 0.85]) k.box(0.1, levels * 0.8 + 0.2, 0.55, C.milk, { x: x + s, y: 0.4, z: -0.95 })
      for (let l = 0; l <= levels; l++) k.box(1.8, 0.09, 0.6, C.milk, { x, y: 0.5 + l * 0.8, z: -0.95 })
      for (let l = 0; l < levels; l++) for (let bx = -0.74; bx < 0.6; ) {
        const w = r(0.1, 0.19)
        k.box(w, r(0.42, 0.64), 0.36, tones[Math.floor(r(0, 7))], { x: x + bx + w / 2, y: 0.59 + l * 0.8, z: -0.9 }, 0.02)
        bx += w + 0.015
      }
    }
    shelf(-1.9, 3)
    shelf(0, 4)
    shelf(1.9, 3)
    k.slab(arch(1.7, 1.1), 0.5, C.blush, { y: 3.75, z: -0.95 }, 0.05)
    k.blossom(0.28, C.milk, { y: 4.2, z: -0.66 })
    for (const x of [0.75, 1.2]) k.tube([[x, 0.5, 0.2], [x, 2, -0.3], [x, 3, -0.6]], 0.035, C.gold, { mat: 'gold' })
    for (let i = 0; i < 6; i++) k.box(0.45, 0.04, 0.06, C.gold, { x: 0.975, y: 0.75 + i * 0.36, z: 0.12 - i * 0.12, mat: 'gold' })
  })
  const pages = Array.from({ length: 7 }, (_, i) =>
    paint((k) => {
      k.box(0.46, 0.015, 0.6, i % 2 ? '#fffafa' : '#fbe3ea', { rz: 0.15 }, 0.005)
      for (let l = 0; l < 3; l++) k.box(0.3, 0.01, 0.03, C.rose, { y: 0.018, z: -0.15 + l * 0.14, rz: 0.15 }, 0.002)
    }),
  )
  return {
    parts: [base, ...pages],
    tick: (t) => pages.forEach((p, i) => {
      const u = (t * 0.07 + i / 7) % 1
      const a = u * 7 + i
      p.position.set(cos(a) * (0.5 + u * 1.6), 0.9 + u * 3.6, 0.7 + sin(a) * 0.8)
      p.rotation.set(sin(t + i) * 0.5 + 0.6, a, cos(t * 0.7 + i) * 0.4)
      p.scale.setScalar(Math.min(1, u * 6, (1 - u) * 5))
    }),
  }
}

/** A table-top country with a budgeted route through its best stops. */
function trail(): Model {
  const hill = (x: number, z: number) => 0.55 * Math.exp(-((x + 1.3) ** 2 + (z + 0.5) ** 2) * 0.9) * 2 + 1.5 * Math.exp(-((x - 1.4) ** 2 + (z + 0.7) ** 2) * 1.3) + 0.25 * Math.exp(-((x - 0.2) ** 2 + (z - 0.9) ** 2) * 2)
  const stops: [number, number][] = [[-2.1, 1.2], [-1.3, -0.4], [0, 0.1], [1.4, -0.65], [1.9, 0.9], [0.2, 1]]
  const loop = new THREE.CatmullRomCurve3(stops.map(([x, z]) => new THREE.Vector3(x, 0, z)), true)
  const on = (u: number, out = new THREE.Vector3()) => {
    loop.getPoint(u, out)
    out.y = hill(out.x, out.z) + 0.74
    return out
  }
  const table = paint((k) => {
    k.box(5.9, 0.28, 3.9, C.wood, { y: 0.28 }, 0.1)
    for (const x of [-2.5, 2.5]) for (const z of [-1.5, 1.5]) k.cyl(0.14, 0.1, 0.32, C.wood, { x, z })
    const g = new THREE.PlaneGeometry(5.5, 3.5, 60, 40).rotateX(-PI / 2)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setY(i, hill(pos.getX(i), pos.getZ(i)))
    g.computeVertexNormals()
    k.add(g, '#bfdfb2', { y: 0.6 })
    k.cyl(0.55, 0.55, 0.03, '#a8d8e8', { x: -0.6, y: 0.64, z: -1.15, s: [1.4, 1, 0.8], mat: 'gloss' })
    const p = new THREE.Vector3()
    for (let i = 0; i < 64; i++) {
      on(i / 64, p)
      k.ball(0.045, C.berry, { x: p.x, y: p.y - 0.06, z: p.z }, 6)
    }
    stops.forEach(([x, z], i) => {
      const y = hill(x, z) + 0.62
      const reward = [0, 0.75, 0.5, 1.05, 0.65, 0.45][i]
      if (!i) {
        k.box(0.5, 0.4, 0.5, C.blush, { x, y, z })
        k.cone(0.46, 0.35, C.berry, { x, y: y + 0.4, z, ry: PI / 4 }, 4)
        return
      }
      k.cone(0.16 + reward * 0.08, 0.5, [C.rose, C.iris, C.butter, C.coral, C.lilac][i - 1], { x, y: y + 0.52, z, rx: PI, mat: 'gloss' })
      k.ball(0.17 + reward * 0.09, [C.rose, C.iris, C.butter, C.coral, C.lilac][i - 1], { x, y: y + 0.56, z, mat: 'gloss' })
      k.ball(0.08, C.milk, { x, y: y + 0.6, z: z + 0.2 }, 8)
    })
    for (const [x, z] of [[-2.4, -1.2], [-2, -1.4], [2.4, -1.3], [0.5, -1.3], [-0.6, 1.4], [2.5, 0.1]]) k.cone(0.17, 0.5, C.leaf, { x, y: hill(x, z) + 0.6, z }, 10)
    // Hourglass: the time budget
    k.at({ x: 2.6, y: 0.5, z: 1.45 }, () => {
      for (const y of [0, 1]) k.cyl(0.32, 0.32, 0.09, C.gold, { y, mat: 'gold' })
      k.cone(0.26, 0.5, C.honey, { y: 0.08 })
      k.cone(0.26, 0.5, '#ffffff', { y: 1.02, rx: PI, mat: 'glass' })
      for (let i = 0; i < 3; i++) k.cyl(0.025, 0.025, 1, C.gold, { x: cos(i * 2.1) * 0.28, z: sin(i * 2.1) * 0.28, mat: 'gold' }, 6)
    })
  })
  const van = paint((k) => {
    k.box(0.5, 0.24, 0.26, C.butter, { y: 0.07 })
    k.box(0.32, 0.18, 0.24, C.milk, { y: 0.29, x: -0.04 })
    for (const x of [-0.15, 0.15]) for (const z of [-0.13, 0.13]) k.cyl(0.07, 0.07, 0.05, C.plum, { x, y: 0.07, z, rx: PI / 2 }, 10)
  })
  const ahead = new THREE.Vector3()
  return {
    parts: [table, van],
    tick: (t) => {
      const u = (t * 0.045) % 1
      on(u, van.position)
      van.position.y -= 0.08
      on((u + 0.01) % 1, ahead)
      van.rotation.y = -Math.atan2(ahead.z - van.position.z, ahead.x - van.position.x)
    },
  }
}

/** The department's records: a cabinet whose drawers open one by one. */
function archive(): Model {
  const tones = [C.rose, C.lilac, C.butter, C.sage, C.coral, C.iris, '#8ecbe6', C.blush, C.honey]
  const shell = paint((k) => {
    k.box(4.2, 0.3, 1.7, C.plum, {}, 0.08)
    k.box(4, 3.4, 1.5, C.milk, { y: 0.3 }, 0.12)
    k.box(4.3, 0.18, 1.8, C.blush, { y: 3.65 })
    roseBowl(k, -1.2, 3.83)
    for (let i = 0; i < 4; i++) k.box(1.1 - i * 0.08, 0.13, 0.75, [C.lilac, C.rose, C.butter, C.sage][i], { x: 1, y: 3.83 + i * 0.13, ry: i * 0.12 }, 0.03)
    k.at({ x: 2.75, z: 0.8, ry: -0.35 }, () => {
      // A little chart board beside it
      k.box(0.08, 2, 0.08, C.wood, { x: -0.5 })
      k.box(0.08, 2, 0.08, C.wood, { x: 0.5 })
      k.box(1.35, 1.05, 0.08, '#fffafa', { y: 0.95, z: 0.05 })
      for (let i = 0; i < 4; i++) k.box(0.19, 0.25 + i * 0.16, 0.06, [C.rose, C.lilac, C.sage, C.coral][i], { x: (i - 1.5) * 0.29, y: 1.06, z: 0.12 }, 0.02)
    })
  })
  const drawers = tones.map((tone, i) => {
    const d = paint((k) => {
      k.box(1.18, 0.95, 0.1, tone, { z: 0.02 }, 0.06)
      k.ring(0.13, 0.03, C.gold, { y: 0.4, z: 0.1, mat: 'gold' })
      k.box(0.62, 0.2, 0.03, '#fffafa', { y: 0.64, z: 0.08 }, 0.02)
      k.box(1.05, 0.7, 1, C.cream, { z: -0.52, y: 0.05 })
      for (let f = 0; f < 6; f++) k.box(0.92, 0.78 + (f % 2) * 0.08, 0.05, tones[(i + f) % 9], { z: -0.15 - f * 0.14, y: 0.08 }, 0.02)
    })
    d.position.set(((i % 3) - 1) * 1.27, 2.62 - Math.floor(i / 3) * 1.08, 0.76)
    return d
  })
  return {
    parts: [shell, ...drawers],
    tick: (t) => drawers.forEach((d, i) => {
      const wave = sin(t * 0.55 - ((i * 4) % 9) * 0.7)
      d.position.z = 0.76 + THREE.MathUtils.smoothstep(wave, 0.35, 0.95) * 0.75
    }),
  }
}

function roseBowl(k: Kit, x: number, y: number) {
  k.cyl(0.32, 0.2, 0.32, C.rose, { x, y, mat: 'gloss' })
  for (let i = 0; i < 12; i++) k.ball(0.16, [C.milk, C.blush, C.leaf, C.lilac][i % 4], { x: x + cos(i * 2.4) * Math.sqrt(i / 12) * 0.38, y: y + 0.42 - Math.sqrt(i / 12) * 0.12, z: sin(i * 2.4) * Math.sqrt(i / 12) * 0.38 }, 8)
}

/** Marks and attendance served as a patisserie: macaron bars and a pie chart. */
function patisserie(): Model {
  const heights = [3, 5, 4, 7, 6]
  const tones = [C.rose, C.lilac, C.butter, C.sage, C.coral]
  const base = paint((k) => {
    k.box(5.4, 0.95, 1.7, C.blush, { z: -0.3 }, 0.1)
    for (let i = 0; i < 9; i++) k.slab(arch(0.46, 0.62), 0.08, C.milk, { x: (i - 4) * 0.58, y: 0.16, z: 0.57 }, 0.01)
    k.box(5.7, 0.14, 2, C.milk, { y: 0.95, z: -0.3 })
    for (const x of [-2.6, 2.6]) k.cyl(0.06, 0.06, 2.7, C.gold, { x, y: 1.05, z: -0.9, mat: 'gold' }, 10)
    for (let i = 0; i < 12; i++) {
      k.box(0.47, 0.08, 1.5, i % 2 ? C.milk : C.rose, { x: (i - 5.5) * 0.47, y: 3.8, z: -0.35, rx: 0.3 })
      k.cyl(0.235, 0.235, 0.07, i % 2 ? C.milk : C.rose, { x: (i - 5.5) * 0.47, y: 3.5, z: 0.35, rx: PI / 2 }, 18)
    }
    // Pie chart on a stand
    k.at({ x: 2.2, y: 1.09, z: -0.1 }, () => {
      k.cyl(0.08, 0.3, 0.45, C.milk, { mat: 'gloss' })
      k.cyl(0.72, 0.68, 0.07, C.milk, { y: 0.45, mat: 'gloss' }, 32)
    })
  })
  const pie = paint((k) => {
    const parts: [number, number, string][] = [[0, 2.6, C.rose], [2.6, 1.7, C.butter], [4.3, 1.1, C.lilac], [5.4, 0.88, C.sage]]
    parts.forEach(([from, size, tone], i) => {
      const push = i === 2 ? 0.12 : 0.015
      const a = from + size / 2
      k.add(new THREE.CylinderGeometry(0.6, 0.6, 0.28, 24, 1, false, from, size).translate(0, 0.14, 0), tone, { x: sin(a) * push, z: cos(a) * push })
      k.ball(0.07, C.milk, { x: sin(a) * 0.4, y: 0.32, z: cos(a) * 0.4 }, 8)
    })
  })
  pie.position.set(2.2, 1.61, -0.1)
  const macarons: { mesh: THREE.Group; y: number; order: number }[] = []
  heights.forEach((n, b) => {
    for (let i = 0; i < n; i++) {
      const mesh = paint((k) => {
        k.ball(0.27, tones[b], { y: 0.16, s: [1, 0.42, 1] }, 16)
        k.cyl(0.25, 0.25, 0.07, '#fffafa', { y: 0.085 }, 18)
        k.ball(0.27, tones[b], { y: 0.08, s: [1, 0.36, 1] }, 16)
      })
      const y = 1.09 + i * 0.26
      mesh.position.set(-2.25 + b * 0.72, y, -0.1)
      macarons.push({ mesh, y, order: b * 0.16 + i * 0.09 })
    }
  })
  return {
    parts: [base, pie, ...macarons.map((m) => m.mesh)],
    tick: (t) => {
      pie.rotation.y = t * 0.35
      // Every so often the bars hop, left to right.
      for (const m of macarons) m.mesh.position.y = m.y + Math.max(0, sin(((t * 0.9 - m.order) % 5) * PI)) * (((t * 0.9 - m.order) % 5) < 1 && t * 0.9 > m.order ? 0.22 : 0)
    },
  }
}

/** A kennel, a puppy and a cat. */
function pets(): Model {
  const fur = '#f3c79b'
  const base = paint((k) => {
    k.at({ x: -1.25, z: -0.6 }, () => {
      k.box(2.2, 1.7, 1.9, C.butter, {}, 0.1)
      k.slab(gable(2.8, 1.2), 2.2, C.coral, { y: 1.7 }, 0.08)
      k.slab(arch(1, 1.3), 0.12, '#8d5566', { z: 0.96 }, 0.02)
      k.slab(heart(0.2), 0.08, C.milk, { y: 2.15, z: 1.14 }, 0.02)
    })
    // Puppy
    k.at({ x: 0.55, z: 0.7, ry: 0.25 }, () => {
      k.ball(0.52, fur, { y: 0.55, s: [0.92, 1.05, 0.95] })
      k.ball(0.3, C.milk, { y: 0.55, z: 0.3, s: [0.95, 1.15, 0.7] })
      for (const x of [-0.24, 0.24]) {
        k.cyl(0.12, 0.13, 0.5, fur, { x, z: 0.36 }, 12)
        k.ball(0.15, C.milk, { x, y: 0.08, z: 0.44, s: [1, 0.7, 1.2] }, 10)
        k.ball(0.22, fur, { x: x * 1.7, y: 0.2, z: 0, s: [1, 0.8, 1.4] }, 10)
      }
      k.ring(0.32, 0.055, C.rose, { y: 0.98, z: 0.08, rx: PI / 2 })
      k.ball(0.08, C.gold, { y: 0.9, z: 0.42, mat: 'gold' }, 10)
    })
    // Cat
    k.at({ x: 2.05, z: 0.35, ry: -0.35 }, () => {
      k.ball(0.42, '#fffafa', { y: 0.48, s: [0.88, 1.15, 0.9] })
      k.ball(0.36, '#fffafa', { y: 1.12 })
      for (const x of [-0.2, 0.2]) {
        k.cone(0.13, 0.26, C.lilac, { x, y: 1.36, rz: -x * 0.8 }, 12)
        k.ball(0.045, C.plum, { x: x * 0.65, y: 1.16, z: 0.33 }, 8)
        k.ball(0.1, '#fffafa', { x: x * 0.75, y: 0.1, z: 0.3, s: [1, 0.7, 1.3] }, 8)
        for (const y of [0, 0.05]) k.box(0.22, 0.01, 0.01, C.plum, { x: x * 1.55, y: 1.03 + y, z: 0.28, rz: x * y * 12 }, 0.003)
      }
      k.ball(0.035, C.rose, { y: 1.07, z: 0.36 }, 8)
      k.ring(0.26, 0.045, C.iris, { y: 0.84, rx: PI / 2 })
      k.tube([[0.2, 0.15, -0.25], [0.6, 0.12, -0.3], [0.78, 0.45, -0.2], [0.65, 0.75, -0.2]], 0.07, '#fffafa')
    })
    // Bowl, bone and ball
    k.cyl(0.32, 0.4, 0.2, C.iris, { x: 1.35, z: 1.65, mat: 'gloss' })
    for (let i = 0; i < 8; i++) k.ball(0.09, C.wood, { x: 1.35 + cos(i * 2.4) * 0.15, y: 0.22, z: 1.65 + sin(i * 2.4) * 0.15 }, 6)
    k.at({ x: -0.6, y: 0.1, z: 1.85, ry: 0.5 }, () => {
      k.cyl(0.07, 0.07, 0.5, C.milk, { x: -0.25, rz: -PI / 2 }, 10)
      for (const x of [-0.28, 0.28]) for (const z of [-0.08, 0.08]) k.ball(0.1, C.milk, { x, z }, 10)
    })
    k.box(0.1, 1.5, 0.1, C.wood, { x: 2.8, z: -0.9 })
    k.box(1.05, 0.75, 0.1, '#fffafa', { x: 2.8, y: 1.3, z: -0.85 })
    k.ball(0.15, C.rose, { x: 2.8, y: 1.6, z: -0.78, s: [1.2, 1, 0.4] }, 12)
    for (let i = 0; i < 3; i++) k.ball(0.075, C.rose, { x: 2.8 + (i - 1) * 0.18, y: 1.82 - Math.abs(i - 1) * 0.05, z: -0.78, s: [1, 1.2, 0.5] }, 8)
  })
  const head = paint((k) => {
    k.ball(0.43, fur)
    k.ball(0.22, C.milk, { y: -0.1, z: 0.32, s: [1.05, 0.8, 0.9] }, 12)
    k.ball(0.075, C.plum, { y: -0.02, z: 0.52, mat: 'gloss' }, 10)
    k.ball(0.09, C.rose, { y: -0.23, z: 0.42, s: [0.8, 1, 0.4] }, 8)
    for (const x of [-1, 1]) {
      k.ball(0.055, C.plum, { x: x * 0.17, y: 0.1, z: 0.38, mat: 'gloss' }, 8)
      k.ball(0.2, '#c98a62', { x: x * 0.4, y: 0.02, s: [0.5, 1.45, 0.85], rz: x * 0.25 }, 12)
    }
  })
  head.position.set(0.58, 1.4, 0.8)
  const tail = paint((k) => k.tube([[0, 0, 0], [0, 0.2, -0.18], [0, 0.48, -0.16]], 0.08, fur))
  tail.position.set(0.42, 0.5, 0.2)
  const ball = paint((k) => { k.ball(0.22, C.rose, { mat: 'gloss' }); k.ring(0.2, 0.035, C.milk, { mat: 'gloss' }) })
  return {
    parts: [base, head, tail, ball],
    tick: (t) => {
      head.rotation.set(sin(t * 0.9) * 0.08, 0.25 + sin(t * 0.5) * 0.3, sin(t * 0.7) * 0.14)
      tail.rotation.z = sin(t * 9) * 0.5
      ball.position.set(0.2 + sin(t * 0.7) * 0.6, 0.22 + Math.abs(sin(t * 2.1)) * 0.45, 2.1)
      ball.rotation.z = -sin(t * 0.7) * 3
    },
  }
}

/** Rooms to book, a timetable and a clock. */
function department(): Model {
  const base = paint((k) => {
    k.box(5.4, 3.1, 1.1, '#f6ddeb', { z: -0.7 }, 0.1)
    k.box(5.7, 0.22, 1.5, C.milk, { y: 3.05, z: -0.6 })
    k.slab(gable(2.3, 0.9), 1, C.iris, { y: 3.27, z: -0.6 }, 0.06)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.65
      k.slab(arch(1.2, 2.15), 0.12, C.milk, { x, z: -0.12 }, 0.02)
      k.slab(arch(0.98, 1.95), 0.04, C.light, { x, z: -0.05, mat: 'glow' }, 0)
      k.box(0.46, 0.22, 0.05, C.plum, { x, y: 2.35, z: -0.12 })
    }
    k.cyl(0.46, 0.46, 0.1, '#fffafa', { y: 3.72, z: -0.08, rx: PI / 2 }, 32)
    k.ring(0.46, 0.05, C.gold, { y: 3.72, z: 0.02, mat: 'gold' })
    // Giant key
    k.at({ x: 2.5, y: 0.75, z: 1.1, rz: 0.35, ry: -0.3 }, () => {
      k.ring(0.32, 0.09, C.gold, { y: 0.9, mat: 'gold' })
      k.cyl(0.07, 0.07, 1.15, C.gold, { y: -0.55, mat: 'gold' }, 12)
      for (const y of [-0.5, -0.25]) k.box(0.3, 0.12, 0.1, C.gold, { x: 0.18, y, mat: 'gold' })
    })
    // Timetable on an easel
    k.at({ x: -2.4, z: 1, ry: 0.35 }, () => {
      for (const x of [-0.45, 0.45]) k.cyl(0.04, 0.04, 1.9, C.wood, { x, rz: -x * 0.2 }, 8)
      k.box(1.35, 1.1, 0.08, '#fffafa', { y: 0.65, z: 0.06 })
      k.box(1.35, 0.2, 0.1, C.rose, { y: 1.58, z: 0.06 })
      const tones = [C.lilac, C.butter, C.sage, C.blush]
      for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) if ((a * 3 + b * 2) % 5) k.box(0.2, 0.17, 0.04, tones[(a + b) % 4], { x: (a - 2) * 0.24, y: 0.72 + b * 0.21, z: 0.11 }, 0.02)
    })
    k.box(1.5, 0.14, 0.5, C.wood, { x: 0.2, y: 0.35, z: 1.4 })
    for (const x of [-0.4, 0.8]) k.box(0.12, 0.36, 0.4, C.wood, { x, z: 1.4 })
  })
  const doors = [C.rose, C.sage, C.lilac].map((tone, i) => {
    const hinge = new THREE.Group()
    hinge.add(paint((k) => {
      k.slab(arch(0.98, 1.95), 0.1, tone, { x: 0.49 }, 0.02)
      for (const y of [0.25, 0.95]) k.box(0.6, 0.5, 0.05, C.milk, { x: 0.49, y, z: 0.06 }, 0.03)
      k.ball(0.06, C.gold, { x: 0.84, y: 0.9, z: 0.12, mat: 'gold' }, 10)
    }))
    hinge.position.set((i - 1) * 1.65 - 0.49, 0, 0.03)
    return hinge
  })
  const hands = new THREE.Group()
  hands.add(paint((k) => k.box(0.04, 0.34, 0.03, C.plum)), paint((k) => k.box(0.05, 0.23, 0.03, C.berry)))
  hands.position.set(0, 3.72, 0.06)
  return {
    parts: [base, hands, ...doors],
    tick: (t) => {
      doors.forEach((d, i) => (d.rotation.y = -THREE.MathUtils.smoothstep(sin(t * 0.6 - i * 1.9), -0.1, 0.9) * 1.15))
      hands.children[0].rotation.z = -t * 0.5
      hands.children[1].rotation.z = -t * 0.042 + 1
    },
  }
}

/** This site, kept in a snow globe. */
function globe(): Model {
  const base = paint((k) => {
    k.cyl(1.75, 2.05, 0.7, C.rose, { mat: 'gloss' }, 48)
    k.ring(1.82, 0.1, C.gold, { y: 0.68, rx: PI / 2, mat: 'gold' })
    k.ring(2.02, 0.07, C.gold, { y: 0.1, rx: PI / 2, mat: 'gold' })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      k.slab(heart(0.14), 0.05, C.milk, { x: cos(a) * 1.94, y: 0.4, z: sin(a) * 1.94, ry: PI / 2 - a }, 0.01)
    }
    k.ball(2, '#ffffff', { y: 2.35, mat: 'glass' }, 40)
  })
  const small = paint((k) => {
    k.cyl(1.55, 1.5, 0.12, '#c3e0b4', {}, 40)
    k.ring(0.62, 0.09, C.milk, { y: 0.75, z: 0.5 })
    for (let i = 0; i < 20; i++) k.blossom(0.09, [C.rose, C.milk, C.lilac][i % 3], { x: cos(i * 0.22 - 0.4) * 0.64, y: 0.75 + sin(i * 0.22 - 0.4) * 0.64, z: 0.58 })
    k.box(0.8, 0.6, 0.6, C.blush, { x: -0.65, y: 0.1, z: -0.5 })
    k.slab(gable(1, 0.45), 0.7, C.berry, { x: -0.65, y: 0.7, z: -0.5 }, 0.03)
    k.box(0.16, 0.2, 0.04, C.light, { x: -0.65, y: 0.3, z: -0.18, mat: 'glow' })
    k.cyl(0.05, 0.07, 0.8, C.bark, { x: 0.8, y: 0.1, z: -0.4 }, 8)
    for (let i = 0; i < 8; i++) k.ball(0.28, i % 2 ? '#f6b7c9' : '#fbd5df', { x: 0.8 + cos(i * 2.4) * 0.28, y: 1.05 + (i % 3) * 0.14, z: -0.4 + sin(i * 2.4) * 0.28 }, 10)
    k.ball(0.22, C.rose, { x: 0.05, y: 2.25, z: -0.2, mat: 'gloss' }, 14)
    k.box(0.1, 0.09, 0.1, C.wood, { x: 0.05, y: 1.85, z: -0.2 })
  })
  small.position.y = 1.15
  const r = seeded(77)
  const snow = Array.from({ length: 26 }, (_, i) => {
    const mesh = paint((k) => k.ball(0.05, i % 2 ? '#f39bb5' : '#ffffff', { s: [1.3, 0.35, 1] }, 6))
    return { mesh, a: r(0, 6.3), d: r(0.2, 1.5), y: r(), speed: r(0.05, 0.1) }
  })
  return {
    parts: [base, small, ...snow.map((s) => s.mesh)],
    tick: (t) => {
      small.rotation.y = t * 0.16
      for (const s of snow) {
        const y = 1 - ((t * s.speed + s.y) % 1)
        const a = s.a + t * 0.35
        const reach = Math.min(s.d, Math.sqrt(Math.max(0, 1.85 ** 2 - (y * 2.8 - 1.1) ** 2)))
        s.mesh.position.set(cos(a) * reach, 1.25 + y * 2.8, sin(a) * reach)
        s.mesh.rotation.set(t + s.a, a, 0)
      }
    },
  }
}

const models: Record<(typeof projects)[number]['id'], () => Model> = {
  'smart-energy': energy,
  sevasetu: bridge,
  'campus-resources': library,
  budgettrail: trail,
  'cs-data-portal': archive,
  'campus-performance': patisserie,
  'pawsitive-life': pets,
  'cs-department-portal': department,
  portfolio: globe,
}

/** One plot per project: a garden terrace, a name board and the model itself. */
export function projectPlace(index: number): Place {
  const project = projects[index]
  const { x, z, side } = plots[index]
  const model = models[project.id]()
  const group = new THREE.Group()
  const accent = [C.blush, C.lilac, C.butter, C.sage, C.peach][index % 5]
  group.add(
    paint((k) => {
      k.cyl(4.3, 4.45, 0.26, C.milk, {}, 56)
      k.cyl(4, 4, 0.08, accent, { y: 0.23 }, 56)
      for (let i = 0; i < 15; i++) {
        const a = PI * (1 + (i + 0.5) / 15)
        k.ball(0.62, i % 2 ? C.sage : C.leaf, { x: cos(a) * 4, y: 0.6, z: sin(a) * 4 }, 10)
        k.blossom(0.22, [C.rose, C.milk, C.lilac][i % 3], { x: cos(a) * 3.6, y: 0.95, z: sin(a) * 3.6 + 0.2 })
      }
      for (const s of [-1, 1]) k.cyl(0.07, 0.09, 0.95, C.gold, { x: s * 1.2, y: 0.2, z: 3.4, mat: 'gold' }, 10)
      k.box(3.5, 0.78, 0.14, '#fffafa', { y: 0.5, z: 3.55 }, 0.07)
    }),
  )
  const name = label(3.3, 0.66, (ctx, w, h) => write(ctx, project.name, { x: w / 2, y: h / 2 + 2, width: w * 0.98, size: h * (project.name.length > 22 ? 0.4 : 0.52), color: '#6b3563', leading: 1.05 }), { clear: true, ratio: 190 })
  name.position.set(0, 0.89, 3.64)
  const body = new THREE.Group()
  body.position.set(0, 0.31, -0.1)
  body.add(...model.parts)
  group.add(name, body)
  group.position.set(x, 0, z)
  // Turn to face the visitor walking up the street.
  group.rotation.y = -side * 0.98
  return { group, z, reach: 55, tick: model.tick }
}

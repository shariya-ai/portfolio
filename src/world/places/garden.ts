import * as THREE from 'three'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { FontLoader, type FontData } from 'three/addons/loaders/FontLoader.js'
import { media, skillGroups } from '../../data/content'
import { arch, C, heart, Kit, label, paint, seeded, write, type Place } from '../kit'
import nameFont from '../name-font.json'
import { cloud, planter } from '../nature'
import { pointing } from '../post'
import { places } from '../route'

const { PI, sin, cos } = Math

/* ---------- Home: her name above a moon gate ---------- */
export function gate(): Place {
  const group = paint((k) => {
    const r = seeded(12)
    k.ring(2.75, 0.34, C.milk, { y: 2.55 })
    k.ring(2.35, 0.07, C.gold, { y: 2.55, mat: 'gold' })
    for (const x of [-1, 1]) {
      k.box(3.6, 1.5, 0.7, C.blush, { x: x * 4.6 }, 0.12)
      k.box(3.9, 0.22, 0.95, C.milk, { x: x * 4.6, y: 1.5 })
      k.box(1, 2.3, 1, C.milk, { x: x * 6.7 }, 0.12)
      k.ball(0.5, C.blush, { x: x * 6.7, y: 2.7, mat: 'gloss' })
      for (let i = 0; i < 4; i++) k.ball(0.55, i % 2 ? C.sage : C.leaf, { x: x * (3.2 + i * 0.95), y: 1.95, s: [1, 0.75, 0.8] }, 10)
      for (let i = 0; i < 16; i++) {
        k.blossom(r(0.16, 0.3), [C.rose, C.milk, C.blush, C.lilac][i % 4], { x: x * r(2.9, 6.4), y: r(1.7, 2.35), z: r(0.3, 0.55) })
      }
    }
    // Flowers climb the ring, thickest on the left and over the top.
    for (let i = 0; i < 84; i++) {
      const a = PI * (1.32 - (i / 84) * 1.5) + r(-0.05, 0.05)
      const d = 2.8 + r(-0.28, 0.42)
      const at = { x: cos(a) * d, y: 2.55 + sin(a) * d, z: r(0.18, 0.5), ry: r(-0.4, 0.4), rz: r(0, 6) }
      if (i % 3 === 0) k.ball(r(0.2, 0.34), i % 2 ? C.sage : C.leaf, { ...at, z: at.z - 0.2, s: [1.2, 0.8, 0.8] }, 8)
      k.blossom(r(0.17, 0.4), [C.rose, '#fbd5df', C.milk, C.coral, C.lilac][i % 5], at)
    }
  })

  const font = new FontLoader().parse(nameFont as unknown as FontData)
  const letters = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color: '#ef8fae', roughness: 0.22, metalness: 0.05 })
  for (const [word, y, size] of [
    ['Syeda', 9.35, 2.5],
    ['Shariya', 6.35, 3.1],
  ] as const) {
    const g = new TextGeometry(word, {
      font,
      size,
      depth: 0.55,
      curveSegments: 10,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.14,
      bevelSegments: 5,
    })
    g.computeBoundingBox()
    g.translate(-(g.boundingBox!.max.x + g.boundingBox!.min.x) / 2, 0, -0.28)
    const mesh = new THREE.Mesh(g, material)
    mesh.position.y = y
    mesh.castShadow = true
    letters.add(mesh)
  }
  group.add(letters)
  const puffs = [cloud(31, 0.55), cloud(32, 0.5), cloud(33, 0.42)]
  puffs[0].position.set(-6.6, 6, 0.9)
  puffs[1].position.set(6.9, 8.9, -1)
  puffs[2].position.set(-5.2, 9.9, -1.4)
  group.add(...puffs)
  const home = puffs.map((p) => p.position.x)
  return {
    group,
    z: 0,
    reach: 40,
    tick: (time) => {
      letters.position.y = sin(time * 0.7) * 0.12
      puffs.forEach((p, i) => (p.position.x = home[i] + sin(time * 0.3 + i * 2) * 0.35))
    },
  }
}

/* ---------- About: her writing room ---------- */
const roses = (k: Kit, x: number, y: number, z: number, color: string) => {
  k.cyl(0.13, 0.1, 0.34, C.milk, { x, y, z, mat: 'gloss' })
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9
    const h = 0.55 + (i % 3) * 0.12
    k.tube(
      [
        [x, y + 0.3, z],
        [x + cos(a) * 0.1, y + h * 0.7, z + sin(a) * 0.1],
        [x + cos(a) * 0.24, y + h, z + sin(a) * 0.2],
      ],
      0.012,
      C.leaf,
    )
    k.ball(0.095, i % 3 ? color : C.milk, { x: x + cos(a) * 0.24, y: y + h + 0.03, z: z + sin(a) * 0.2 }, 9)
  }
}

export function racket(k: Kit, color: string = C.rose) {
  k.ring(0.34, 0.03, color, { y: 1.25, s: [0.84, 1, 1], mat: 'gloss' })
  for (let i = -3; i <= 3; i++) {
    k.box(0.006, 0.62 - Math.abs(i) * 0.06, 0.006, C.milk, { x: i * 0.075, y: 0.94 + Math.abs(i) * 0.03 }, 0.002)
    k.box(0.52 - Math.abs(i) * 0.05, 0.006, 0.006, C.milk, { y: 1.25 + i * 0.085 }, 0.002)
  }
  k.cyl(0.018, 0.018, 0.5, C.gold, { y: 0.42, mat: 'gold' }, 8)
  k.cyl(0.035, 0.04, 0.42, C.plum, {}, 10)
}

export function cottage(): Place {
  const { roomFront: f, roomBack: b } = places
  const depth = f - b
  const mid = (f + b) / 2
  const group = new THREE.Group()
  const wall = (color: string, holes: THREE.Shape[], z: number) => {
    const s = new THREE.Shape().moveTo(-6, 0).lineTo(6, 0).lineTo(6, 4.7).lineTo(0, 8.2).lineTo(-6, 4.7).closePath()
    s.holes = holes
    return (k: Kit) => k.slab(s as THREE.Shape, 0.3, color, { z }, 0.02)
  }
  const move = (s: THREE.Shape, x: number, y = 0) => new THREE.Shape(s.getPoints(16).map((p) => p.add(new THREE.Vector2(x, y))))
  const front = arch(2.6, 3.8)
  const back = move(arch(2.3, 3.5), -3.6)
  const view = move(arch(3.3, 2.7), 1.8, 1.35)

  // The shell lets sunlight straight through, so the room stays bright inside.
  const shell = paint((k) => {
    wall('#f9dfe0', [front], f)(k)
    wall('#fbe9e4', [back, view], b)(k)
    for (const x of [-1, 1]) {
      k.box(0.3, 4.75, depth, x < 0 ? '#f4d3da' : '#f7dcdc', { x: x * 6, z: mid }, 0.02)
      k.box(7.6, 0.3, depth + 1.8, C.berry, { x: x * 3.45, y: 6.4, z: mid, rz: -x * 0.528 }, 0.1)
      k.box(0.16, 0.5, depth - 0.3, C.milk, { x: x * 5.78, z: mid })
    }
    k.box(12, 0.14, depth, '#e9bfa8', { z: mid, y: -0.04 }, 0.02)
    for (let i = 0; i < 12; i++) k.box(11.7, 0.02, 0.03, '#d9a58f', { z: b + 0.5 + i * 0.9, y: 0.1 }, 0.005)
    for (let i = 0; i < 4; i++) k.box(11.6, 0.2, 0.2, C.milk, { y: 4.6, z: b + 1.4 + i * 2.7 })
  })
  shell.traverse((o) => (o.castShadow = false))

  const inside = paint((k) => {
    const r = seeded(4)
    // Facade: door frames, climbing flowers, window boxes.
    for (const [w, h, x, z] of [
      [2.6, 3.8, 0, f + 0.2],
      [2.3, 3.5, -3.6, b + 0.2],
      [2.3, 3.5, -3.6, b - 0.2],
    ]) {
      k.ring(w / 2 + 0.08, 0.13, C.milk, { x, y: h - w / 2, z }, PI)
      for (const s of [-1, 1]) k.cyl(0.13, 0.13, h - w / 2, C.milk, { x: x + s * (w / 2 + 0.08), z }, 10)
    }
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * PI * 1.02
      k.blossom(r(0.14, 0.3), [C.rose, C.milk, C.blush, C.coral][i % 4], {
        x: cos(a) * r(1.6, 2.2),
        y: 2.4 + sin(a) * r(1.5, 2.1) - (i % 5 === 0 ? 0.6 : 0),
        z: f + r(0.25, 0.5),
        rz: r(0, 6),
      })
      if (i % 2) k.ball(r(0.15, 0.26), C.leaf, { x: cos(a) * 1.9, y: 2.4 + sin(a) * 1.8, z: f + 0.2 }, 7)
    }
    for (const x of [-3.9, 3.9]) {
      k.slab(arch(1.6, 2.2), 0.1, C.milk, { x, y: 1.2, z: f + 0.2 })
      k.slab(arch(1.3, 1.9), 0.1, C.light, { x, y: 1.3, z: f + 0.27, mat: 'glow' }, 0)
      k.at({ z: f + 0.5, y: 0.5 }, () => void planter(k, x, 0, C.rose, 1.8))
    }
    // Window over the desk.
    k.ring(1.7, 0.1, C.milk, { x: 1.8, y: 2.4, z: b + 0.2 }, PI)
    k.box(3.6, 0.14, 0.4, C.milk, { x: 1.8, y: 1.28, z: b + 0.2 })
    k.box(0.08, 2.6, 0.08, C.milk, { x: 1.8, y: 1.4, z: b + 0.05 })
    k.box(3.2, 0.08, 0.08, C.milk, { x: 1.8, y: 2.5, z: b + 0.05 })
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        k.cyl(0.1, 0.13, 3.1, i % 2 ? '#fbd3dc' : '#fde3e6', { x: 1.8 + s * (1.75 + i * 0.16), y: 1.1, z: b + 0.35 }, 10)
      }
    }
    k.tube([[-0.6, 4.3, b + 0.35], [1.8, 4.35, b + 0.35], [4.2, 4.3, b + 0.35]], 0.04, C.gold, { mat: 'gold' })
    // Desk with her laptop, books and flowers.
    k.at({ x: 1.8, z: b + 1.35 }, () => {
      k.box(3.5, 0.12, 1.35, C.milk, { y: 1.02 }, 0.05)
      for (const x of [-1.6, 1.6]) for (const z of [-0.5, 0.5]) k.cyl(0.06, 0.035, 1.02, C.gold, { x, z, mat: 'gold' }, 10)
      k.box(1, 0.3, 1.1, C.blush, { x: 1.1, y: 0.72 })
      k.ball(0.05, C.gold, { x: 1.1, y: 0.87, z: 0.58, mat: 'gold' }, 8)
      k.box(1.05, 0.05, 0.7, '#ecd9ee', { x: -0.1, y: 1.14, z: 0.1, mat: 'gloss' }, 0.03)
      k.box(1.05, 0.7, 0.04, '#ecd9ee', { x: -0.1, y: 1.18, z: -0.26, rx: -0.2, mat: 'gloss' }, 0.03)
      k.box(0.95, 0.6, 0.02, '#a98be0', { x: -0.1, y: 1.23, z: -0.235, rx: -0.2, mat: 'glow' }, 0.01)
      const code: [string, number, number][] = [['#fff6f3', 0.5, 0.42], ['#fbd0de', 0.32, 0.32], ['#fbe0a0', 0.42, 0.22], ['#fff6f3', 0.28, 0.12]]
      for (const [c, w, y] of code) k.box(w, 0.035, 0.01, c, { x: -0.48 + w / 2, y: 1.24 + y, z: -0.2 - y * 0.2, mat: 'glow' }, 0.004)
      for (let i = 0; i < 4; i++) k.box(0.62 - i * 0.05, 0.1, 0.42, [C.lilac, C.rose, C.butter, C.sage][i], { x: -1.25, y: 1.14 + i * 0.1, ry: i * 0.16 }, 0.03)
      k.cyl(0.1, 0.08, 0.18, C.rose, { x: 0.75, y: 1.14, z: 0.32, mat: 'gloss' })
      k.ring(0.06, 0.018, C.rose, { x: 0.87, y: 1.23, z: 0.32, mat: 'gloss' })
      roses(k, 1.25, 1.14, -0.1, C.rose)
      k.cyl(0.16, 0.18, 0.05, C.gold, { x: -1.5, y: 1.14, z: -0.35, mat: 'gold' })
      k.cyl(0.02, 0.02, 0.75, C.gold, { x: -1.5, y: 1.14, z: -0.35, mat: 'gold' }, 8)
      k.cyl(0.14, 0.3, 0.34, C.light, { x: -1.5, y: 1.8, z: -0.35, mat: 'glow' })
      // Chair with a heart-shaped back
      k.at({ z: 1.3, ry: 0.35 }, () => {
        k.cyl(0.46, 0.44, 0.16, C.rose, { y: 0.62 })
        k.slab(heart(0.46), 0.14, C.rose, { y: 1.35, z: 0.4 }, 0.05)
        for (const x of [-0.28, 0.28]) for (const z of [-0.28, 0.28]) k.cyl(0.035, 0.025, 0.64, C.gold, { x, z, mat: 'gold' }, 8)
      })
    })
    k.cyl(2.1, 2.1, 0.05, C.lilac, { x: 1.6, y: 0.1, z: b + 3.3 }, 48)
    k.cyl(1.75, 1.75, 0.06, '#f3ecff', { x: 1.6, y: 0.1, z: b + 3.3 }, 48)
    // Reading corner
    k.at({ x: 4.5, z: b + 3.8, ry: -0.95 }, () => {
      k.box(1.5, 0.45, 1.3, C.sage, { y: 0.3 }, 0.18)
      k.box(1.5, 1.25, 0.4, C.sage, { y: 0.5, z: -0.55 }, 0.2)
      for (const x of [-0.75, 0.75]) k.box(0.36, 0.62, 1.25, C.sage, { x, y: 0.35 }, 0.17)
      k.box(0.7, 0.62, 0.24, C.blush, { y: 0.75, z: -0.2, rx: -0.25, rz: 0.2 }, 0.12)
      for (const x of [-0.6, 0.6]) for (const z of [-0.45, 0.45]) k.cyl(0.05, 0.03, 0.32, C.wood, { x, z }, 8)
    })
    k.at({ x: 5.2, z: b + 1.4 }, () => {
      k.cyl(0.34, 0.26, 0.6, C.peach)
      for (let i = 0; i < 9; i++) {
        const a = i * 0.72
        const h = (i % 4) * 0.3
        k.ball(0.3, i % 2 ? C.leaf : C.moss, { x: cos(a) * 0.5, y: 1.15 + h, z: sin(a) * 0.45, s: [1, 0.28, 0.6], rz: cos(a) * 0.6, ry: -a }, 10)
        k.tube([[0, 0.55, 0], [cos(a) * 0.2, 0.9 + h * 0.7, sin(a) * 0.2], [cos(a) * 0.45, 1.15 + h, sin(a) * 0.42]], 0.015, C.moss)
      }
    })
    // Bookshelf on the left wall, with her racket leaning beside it.
    k.at({ x: -5.5, z: b + 5, ry: PI / 2 }, () => {
      k.box(2.6, 3.4, 0.12, C.wood, { z: -0.2 })
      for (let s = 0; s < 5; s++) k.box(2.6, 0.09, 0.5, C.milk, { y: 0.15 + s * 0.8 })
      for (const x of [-1.3, 1.3]) k.box(0.1, 3.5, 0.5, C.milk, { x })
      const tones = [C.rose, C.lilac, C.butter, C.sage, C.coral, C.milk, C.iris, C.blush]
      for (let s = 0; s < 4; s++) {
        for (let x = -1.15; x < (s === 1 ? 0.3 : 0.95); ) {
          const w = r(0.09, 0.17)
          k.box(w, r(0.42, 0.62), 0.32, tones[Math.floor(r(0, 8))], { x: x + w / 2, y: 0.24 + s * 0.8, z: 0.02 }, 0.02)
          x += w + 0.012
        }
      }
      roses(k, 0.8, 1.04, 0, C.lilac)
    })
    k.at({ x: -5.3, z: b + 2.6, rz: 0.2, ry: 1.2 }, () => racket(k))
    // Fairy lights strung across the beams.
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i <= 22; i++) {
        const u = i / 22
        k.ball(0.055, C.light, { x: -5.5 + u * 11, y: 4.45 - sin(((u * 3) % 1) * PI) * 0.42, z: b + 1.9 + s * 3.4, mat: 'glow' }, 8)
      }
    }
    k.box(1.5, 1.85, 0.08, C.gold, { x: 5, y: 1.82, z: b + 0.2, mat: 'gold' }, 0.04)
  })

  const portrait = label(1.25, 1.6, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#fbd9e2')
    g.addColorStop(1, '#cdb9f2')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    write(ctx, 'SS', { x: w / 2, y: h / 2, width: w, size: h * 0.36, color: '#6b3563' })
  })
  portrait.position.set(5, 2.75, b + 0.28)
  if (media.photo) {
    new THREE.TextureLoader().load(media.photo, (map) => {
      map.colorSpace = THREE.SRGBColorSpace
      const { width, height } = map.image as HTMLImageElement
      const cut = width / height / (1.25 / 1.6)
      map.repeat.set(Math.min(1, 1 / cut), Math.min(1, cut))
      map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) / 2)
      ;(portrait.material as THREE.MeshBasicMaterial).map = map
    })
  }
  group.add(shell, inside, portrait)
  return { group, z: mid, reach: 52 }
}

/* ---------- Skills: a greenhouse with a flower for each skill ---------- */
const beds = [
  { x: -2.9, z: 0.9, petal: C.rose, kind: 'daisy' },
  { x: -1.55, z: -1.9, petal: C.lilac, kind: 'tulip' },
  { x: 0, z: 0.9, petal: C.coral, kind: 'peony' },
  { x: 1.55, z: -1.9, petal: '#8ecbe6', kind: 'tulip' },
  { x: 2.9, z: 0.9, petal: C.butter, kind: 'daisy' },
]

function bloom(petal: string, kind: string, tall: number): THREE.Group {
  return paint((k) => {
    k.tube([[0, 0, 0], [0.04, tall * 0.5, 0.02], [0, tall, 0]], 0.028, C.moss)
    k.ball(0.17, C.leaf, { x: 0.13, y: tall * 0.45, s: [1, 0.25, 0.5], rz: 0.6 }, 8)
    k.ball(0.15, C.leaf, { x: -0.12, y: tall * 0.6, s: [1, 0.25, 0.5], rz: -0.6 }, 8)
    k.at({ y: tall, z: 0.04, rx: -0.25 }, () => {
      if (kind === 'daisy') {
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * PI * 2
          k.ball(0.15, petal, { x: cos(a) * 0.2, y: sin(a) * 0.2, rz: a, s: [1, 0.42, 0.28] }, 8)
        }
        k.ball(0.12, '#fff3cf', { z: 0.03, s: [1, 1, 0.6] }, 10)
      } else if (kind === 'tulip') {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * PI * 2
          k.ball(0.17, petal, { x: cos(a) * 0.1, y: 0.14, z: sin(a) * 0.1, s: [0.72, 1.45, 0.72], rz: -cos(a) * 0.16, rx: sin(a) * 0.16 }, 10)
        }
      } else {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4
          const d = Math.sqrt(i / 18) * 0.2
          k.ball(0.12, i % 3 ? petal : '#fbcfc7', { x: cos(a) * d, y: sin(a) * d, z: 0.12 - d * 0.5 }, 8)
        }
      }
    })
  })
}

export function greenhouse(): Place {
  const group = new THREE.Group()
  const R = 8.6
  group.add(
    paint((k) => {
      const turn = PI * 2
      k.ring(R, 0.1, C.milk, { y: 3.6, rx: PI / 2 })
      k.ring(R * 0.71, 0.08, C.milk, { y: 3.6 + R * 0.5, rx: PI / 2 })
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5) / 16) * turn
        const [x, z] = [cos(a), sin(a)]
        k.cyl(0.08, 0.1, 3.6, C.milk, { x: x * R, z: z * R }, 8)
        const rib: [number, number, number][] = [0, 0.25, 0.5, 0.75, 1].map((u) => {
          const e = (u * PI) / 2
          return [x * R * cos(e), 3.6 + sin(e) * R * 0.7, z * R * cos(e)]
        })
        k.tube(rib, 0.065, C.milk)
      }
      k.add(new THREE.SphereGeometry(R - 0.05, 32, 12, 0, turn, 0, PI / 2), '#fff4f7', { y: 3.6, s: [1, 0.7, 1], mat: 'glass' })
      k.ball(0.35, C.gold, { y: 3.7 + R * 0.7, mat: 'gold' })
      k.cyl(R, R, 0.08, '#fbe7df', {}, 48)
      k.cyl(3, 3, 0.05, '#f6cfd6', { y: 0.07, z: 1 }, 40)
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * turn
        if (Math.abs(cos(a)) < 0.62) continue
        k.ball(0.65, i % 2 ? C.sage : C.leaf, { x: cos(a) * 7.7, y: 0.45, z: sin(a) * 7.7, s: [1, 0.9, 1] }, 9)
        k.ball(0.4, [C.blush, C.milk, C.lilac][i % 3], { x: cos(a) * 7.4, y: 0.95, z: sin(a) * 7.4 }, 8)
      }
      // Hanging baskets
      for (const [x, z] of [[-3.6, -3.4], [3.6, -3.4], [0, -4.6]]) {
        k.cyl(0.015, 0.015, 3, C.gold, { x, y: 4.2, z, mat: 'gold' }, 6)
        k.ball(0.5, C.wood, { x, y: 4, z, s: [1, 0.6, 1] }, 12)
        for (let i = 0; i < 9; i++) k.ball(0.28, [C.leaf, C.rose, C.milk][i % 3], { x: x + cos(i) * 0.45, y: 4.1 - (i % 3) * 0.18, z: z + sin(i) * 0.45 }, 8)
      }
    }),
  )
  const flowers: { skill: string; mesh: THREE.Group; phase: number }[] = []
  skillGroups.forEach((bed, b) => {
    const { x, z, petal, kind } = beds[b]
    const row = new THREE.Group()
    row.position.set(x, 0, z)
    row.rotation.y = -x * 0.09
    row.add(
      paint((k) => {
        k.box(1.95, 0.72, 1.1, [C.blush, C.milk, C.peach, C.milk, C.blush][b], {}, 0.14)
        k.box(2.05, 0.12, 1.2, C.milk, { y: 0.66 })
        k.box(1.8, 0.06, 0.95, '#8d5f58', { y: 0.76 })
      }),
    )
    const sign = label(
      1.7,
      0.4,
      (ctx, w, h) => {
        ctx.fillStyle = '#fffafa'
        ctx.beginPath()
        ctx.roundRect(0, 0, w, h, h / 2)
        ctx.fill()
        write(ctx, bed.name, { x: w / 2, y: h / 2 + 2, width: w * 0.95, size: h * 0.46, color: '#6b3563' })
      },
      { clear: true, ratio: 200 },
    )
    sign.position.set(0, 0.36, 0.57)
    row.add(sign)
    bed.items.forEach((skill, i) => {
      const n = bed.items.length
      const u = n > 1 ? i / (n - 1) - 0.5 : 0
      const mesh = bloom(petal, kind, 0.75 + ((i * 5) % 4) * 0.2)
      mesh.position.set(u * 1.5, 0.78, i % 2 ? 0.22 : -0.22)
      row.add(mesh)
      flowers.push({ skill, mesh, phase: b * 1.7 + i })
    })
    group.add(row)
  })
  group.position.z = places.greenhouse
  return {
    group,
    z: places.greenhouse,
    reach: 52,
    tick: (time) => {
      for (const f of flowers) {
        const want = pointing.skill === f.skill ? 1.55 : 1
        f.mesh.scale.setScalar(f.mesh.scale.x + (want - f.mesh.scale.x) * 0.12)
        f.mesh.rotation.z = sin(time * 1.1 + f.phase) * 0.06
      }
    },
  }
}

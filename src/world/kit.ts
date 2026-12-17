import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/** The whole world is painted from this box of colours. */
export const C = {
  blush: '#f6c3d0',
  rose: '#e98aa8',
  berry: '#c4527f',
  butter: '#fbe0a0',
  honey: '#f2b866',
  lilac: '#cdb9f2',
  iris: '#9a7fd9',
  sage: '#a9cfae',
  leaf: '#7fb48c',
  moss: '#5f9677',
  sky: '#bfe0f0',
  peach: '#fbcdb0',
  coral: '#f29c8e',
  milk: '#fff6f3',
  cream: '#fbe9dc',
  wood: '#c98f72',
  bark: '#97685f',
  plum: '#5a3258',
  gold: '#edbd68',
  light: '#fff0c0',
} as const

const rough = (roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness, ...extra })

/** Shared by every place, so the whole world needs only a handful of materials. */
export const mats = {
  clay: rough(0.78),
  gloss: rough(0.28),
  gold: rough(0.26, { metalness: 0.75 }),
  glass: rough(0.08, { transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
}
export type Mat = keyof typeof mats

export interface At {
  x?: number
  y?: number
  z?: number
  rx?: number
  ry?: number
  rz?: number
  s?: number | [number, number, number]
  mat?: Mat
}

const tint = new THREE.Color()
const euler = new THREE.Euler()
const quat = new THREE.Quaternion()
const matrixOf = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }: At) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    quat.setFromEuler(euler.set(rx, ry, rz)),
    Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
  )

/** Thousands of pieces share a few hundred shapes, so each shape is only made once. */
const shapes = new Map<string, THREE.BufferGeometry>()
function shape(key: string, make: () => THREE.BufferGeometry) {
  let g = shapes.get(key)
  if (!g) shapes.set(key, (g = make()))
  return g
}

interface Piece {
  source: THREE.BufferGeometry
  color: string
  matrix: THREE.Matrix4
}

const point = new THREE.Vector3()
const normals = new THREE.Matrix3()

/** Writes every piece into one set of buffers, painted and in place. */
function fuse(pieces: Piece[], flat: boolean): THREE.BufferGeometry {
  let vertices = 0
  let corners = 0
  for (const { source } of pieces) {
    vertices += source.attributes.position.count
    corners += source.index?.count ?? source.attributes.position.count
  }
  const position = new Float32Array(vertices * 3)
  const normal = new Float32Array(vertices * 3)
  const color = new Float32Array(vertices * 3)
  const index = new Uint32Array(corners)
  let v = 0
  let c = 0
  for (const { source, color: name, matrix } of pieces) {
    const from = source.attributes.position.array
    const fromNormal = source.attributes.normal.array
    const count = source.attributes.position.count
    if (!source.boundingBox) source.computeBoundingBox()
    const { min, max } = source.boundingBox!
    const tall = max.y - min.y || 1
    normals.getNormalMatrix(matrix)
    tint.set(name)
    const start = v
    for (let i = 0; i < count * 3; i += 3) {
      // Shade each piece a little darker towards its foot, like soft light from above.
      const k = flat ? 1 : 0.84 + (0.16 * (from[i + 1] - min.y)) / tall
      const at = v++ * 3
      point.set(from[i], from[i + 1], from[i + 2]).applyMatrix4(matrix).toArray(position, at)
      point.set(fromNormal[i], fromNormal[i + 1], fromNormal[i + 2]).applyMatrix3(normals).normalize().toArray(normal, at)
      color[at] = tint.r * k
      color[at + 1] = tint.g * k
      color[at + 2] = tint.b * k
    }
    const list = source.index?.array
    for (let i = 0; i < (list?.length ?? count); i++) index[c++] = start + (list ? list[i] : i)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
  g.setAttribute('color', new THREE.BufferAttribute(color, 3))
  g.setIndex(new THREE.BufferAttribute(index, 1))
  return g
}

/**
 * Collects simple painted shapes and fuses them into one mesh per material,
 * which keeps a detailed place down to a few draw calls.
 */
export class Kit {
  private parts = new Map<Mat, Piece[]>()
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()]

  /** Everything drawn inside `draw` is moved, turned and scaled together. */
  at(place: At, draw: () => void) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(matrixOf(place)))
    draw()
    this.stack.pop()
    return this
  }

  add(source: THREE.BufferGeometry, color: string, at: At = {}) {
    const mat = at.mat ?? 'clay'
    const matrix = matrixOf(at).premultiply(this.stack[this.stack.length - 1])
    if (!this.parts.has(mat)) this.parts.set(mat, [])
    this.parts.get(mat)!.push({ source, color, matrix })
    return this
  }

  /** Boxes, cylinders and cones stand on `y`; balls and rings are centred on it. */
  box(w: number, h: number, d: number, color: string, at: At = {}, round = 0.06) {
    const r = Math.min(round, w / 2.01, h / 2.01, d / 2.01)
    // Tiny edges cannot be seen, so thin pieces stay plain boxes.
    const make = () => (r < 0.015 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, r > 0.1 ? 3 : 2, r)).translate(0, h / 2, 0)
    return this.add(shape(`box ${w} ${h} ${d} ${r}`, make), color, at)
  }
  cyl(top: number, bottom: number, h: number, color: string, at: At = {}, sides = 24) {
    const make = () => new THREE.CylinderGeometry(top, bottom, h, sides).translate(0, h / 2, 0)
    return this.add(shape(`cyl ${top} ${bottom} ${h} ${sides}`, make), color, at)
  }
  cone(r: number, h: number, color: string, at: At = {}, sides = 20) {
    return this.add(shape(`cone ${r} ${h} ${sides}`, () => new THREE.ConeGeometry(r, h, sides).translate(0, h / 2, 0)), color, at)
  }
  ball(r: number, color: string, at: At = {}, detail = 16) {
    const s = at.s ?? 1
    const scale: [number, number, number] = Array.isArray(s) ? [s[0] * r, s[1] * r, s[2] * r] : [s * r, s * r, s * r]
    const unit = shape(`ball ${detail}`, () => new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.7)))
    return this.add(unit, color, { ...at, s: scale })
  }
  ring(r: number, tube: number, color: string, at: At = {}, arc = Math.PI * 2) {
    return this.add(shape(`ring ${r} ${tube} ${arc}`, () => new THREE.TorusGeometry(r, tube, 10, r < 0.4 ? 24 : 44, arc)), color, at)
  }
  tube(points: [number, number, number][], r: number, color: string, at: At = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return this.add(new THREE.TubeGeometry(curve, points.length * 6, r, r < 0.03 ? 5 : 8), color, at)
  }
  /** A flat outline given thickness, with softened edges. */
  slab(outline: THREE.Shape, depth: number, color: string, at: At = {}, bevel = 0.04) {
    const g = new THREE.ExtrudeGeometry(outline, {
      depth: depth - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
      curveSegments: 16,
    })
    return this.add(g.translate(0, 0, bevel - depth / 2), color, at)
  }
  blossom(r: number, color: string, at: At = {}, heart: string = C.butter) {
    return this.at(at, () => {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        this.ball(r * 0.5, color, { x: Math.cos(a) * r * 0.58, y: Math.sin(a) * r * 0.58, s: [1, 1, 0.45], mat: at.mat }, 8)
      }
      this.ball(r * 0.3, heart, { z: r * 0.16, mat: at.mat }, 8)
    })
  }

  build(): THREE.Group {
    const group = new THREE.Group()
    for (const [mat, list] of this.parts) {
      const mesh = new THREE.Mesh(fuse(list, mat === 'glow'), mats[mat])
      mesh.castShadow = mat !== 'glass' && mat !== 'glow'
      mesh.receiveShadow = mat !== 'glow' && mat !== 'glass'
      mesh.renderOrder = mat === 'glass' ? 2 : 0
      group.add(mesh)
    }
    this.parts.clear()
    return group
  }
}

export const paint = (draw: (k: Kit) => void) => {
  const k = new Kit()
  draw(k)
  return k.build()
}

export function heart(size: number): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(0, -size)
  s.bezierCurveTo(-size * 1.7, size * 0.1, -size * 0.9, size * 1.25, 0, size * 0.45)
  s.bezierCurveTo(size * 0.9, size * 1.25, size * 1.7, size * 0.1, 0, -size)
  return s
}

export function arch(width: number, height: number): THREE.Shape {
  const r = width / 2
  const s = new THREE.Shape()
  s.moveTo(-r, 0)
  s.lineTo(-r, height - r)
  s.absarc(0, height - r, r, Math.PI, 0, true)
  s.lineTo(r, 0)
  s.closePath()
  return s
}

/** Every written surface, so they can dim together after dark. */
export const signs: THREE.MeshBasicMaterial[] = []

/** Draws words (or anything else) on a small canvas and returns it as a flat panel. */
export function label(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  { clear = false, ratio = 128 } = {},
): THREE.Mesh {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  draw(canvas.getContext('2d')!, canvas.width, canvas.height)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  // Unlit, so writing stays easy to read; the night tint comes from `signs`.
  const material = new THREE.MeshBasicMaterial({ map, transparent: clear, side: THREE.DoubleSide, toneMapped: false })
  signs.push(material)
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material)
}

/** Writes centred text, shrinking it to fit and breaking it over lines at spaces. */
export function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  { x, y, width, size, color, font = 'Yeseva One', leading = 1.12 }: {
    x: number; y: number; width: number; size: number; color: string; font?: string; leading?: number
  },
) {
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `${size}px "${font}"`
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length && ctx.measureText(joined).width <= width) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * leading, width))
}

/** Repeatable random numbers, so the garden grows the same way on every visit. */
export function seeded(seed: number) {
  let s = seed
  return (min = 0, max = 1) => {
    s = (s * 16807) % 2147483647
    return min + (max - min) * ((s - 1) / 2147483646)
  }
}

export interface Place {
  group: THREE.Group
  /** Where along the journey it stands; places far from the camera are not drawn. */
  z: number
  reach?: number
  tick?: (time: number, night: number) => void
}

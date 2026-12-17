import * as THREE from 'three'
import { C, Kit, paint, seeded, type Place } from './kit'
import { places, plots, STREET_END } from './route'

/** Draws a painted model many times over for the price of one. */
export function scatter(model: THREE.Group, spots: THREE.Matrix4[], shadows = true): THREE.Group {
  const group = new THREE.Group()
  for (const child of model.children as THREE.Mesh[]) {
    const many = new THREE.InstancedMesh(child.geometry, child.material, spots.length)
    spots.forEach((m, i) => many.setMatrixAt(i, m))
    many.castShadow = shadows && child.castShadow
    many.receiveShadow = child.receiveShadow
    many.computeBoundingSphere()
    group.add(many)
  }
  return group
}

const spot = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
    new THREE.Vector3(s, s, s),
  )

/** Split by distance so only the nearby stretch of garden is drawn. */
function byStretch(model: THREE.Group, spots: THREE.Matrix4[], size = 45, shadows = true): Place[] {
  const buckets = new Map<number, THREE.Matrix4[]>()
  for (const m of spots) {
    const key = Math.round(m.elements[14] / size)
    buckets.set(key, [...(buckets.get(key) ?? []), m])
  }
  return [...buckets].map(([key, list]) => ({ group: scatter(model, list, shadows), z: key * size, reach: size / 2 + 62 }))
}

const shore = places.campus - 24

/** Height of the land: level along the route, rolling away at the sides, dipping into the lake. */
export function land(x: number, z: number): number {
  const away = Math.max(0, Math.abs(x) - 21)
  const hills = Math.min(11, away * 0.2) * (0.75 + 0.35 * Math.sin(z * 0.06 + x * 0.05) + 0.25 * Math.sin(z * 0.13 - x * 0.09))
  const dip = THREE.MathUtils.smoothstep(shore - z, 0, 9)
  return hills * (1 - dip * 0.85) - dip * 2.2
}

function ground(): THREE.Mesh {
  const length = 470
  const g = new THREE.PlaneGeometry(170, length, 110, 300).rotateX(-Math.PI / 2).translate(0, 0, 45 - length / 2)
  const pos = g.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  const meadow = [new THREE.Color('#a9ceaa'), new THREE.Color('#c0d9b4'), new THREE.Color('#eec9cf')]
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    pos.setY(i, land(x, z))
    const n = 0.5 + 0.5 * Math.sin(x * 0.17 + Math.sin(z * 0.11) * 2)
    c.copy(meadow[0]).lerp(meadow[1], n)
    c.lerp(meadow[2], THREE.MathUtils.smoothstep(Math.abs(x), 18, 60) * (0.35 + 0.4 * Math.sin(z * 0.05) ** 2))
    if (z < shore + 3) c.lerp(new THREE.Color('#f7dcc4'), THREE.MathUtils.smoothstep(shore + 3 - z, 0, 6))
    colors.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))
  mesh.receiveShadow = true
  return mesh
}

function path(): THREE.Group {
  return paint((k) => {
    const slab = (x: number, z: number, w: number, d: number, color: string) => k.box(w, 0.1, d, color, { x, z, y: -0.03 }, 0.04)
    const r = seeded(5)
    const tones = ['#f9dcd6', '#fbe6da', '#f5d0d2']
    // Stepping stones through the meadow, then a tiled street.
    for (let z = 15; z > -15; z -= 1.5) {
      k.cyl(0.9, 0.95, 0.1, tones[Math.floor(r(0, 3))], { x: Math.sin(z * 0.5) * 0.3, z, y: -0.02, s: [r(1, 1.3), 1, r(0.62, 0.72)] }, 18)
    }
    for (let z = -32; z > -37; z -= 1.5) k.cyl(0.8, 0.85, 0.1, tones[0], { x: -3 + (-32 - z) * 0.4, z, s: [1, 1, 0.7] }, 18)
    for (let z = -60; z > STREET_END - 12; z -= 2) {
      for (let i = -2; i <= 2; i++) slab(i * 1.5 + (Math.round(z / 2) % 2 ? 0.35 : -0.35), z, 1.44, 1.92, tones[Math.floor(r(0, 3))])
    }
    for (let z = places.campus + 30; z > places.campus + 9; z -= 2) for (let i = -1; i <= 1; i++) slab(i * 1.9, z, 1.82, 1.92, tones[Math.floor(r(0, 3))])
    for (let i = 0; i < 9; i++) k.cyl(0.8, 0.85, 0.1, tones[i % 3], { x: 11.5 - i * 0.55, z: places.campus + 2 - i * 2.3, s: [1.2, 1, 0.8] }, 18)
  })
}

const blossomTree = (pinks: string[], seed: number) =>
  paint((k) => {
    const r = seeded(seed)
    k.tube([[0, -0.2, 0], [0.12, 1, 0.05], [-0.1, 1.9, 0], [0.1, 2.8, 0.1]], 0.17, C.bark)
    k.tube([[0, 1.5, 0], [0.6, 2.3, 0.2], [1, 2.8, 0.2]], 0.09, C.bark)
    k.tube([[0, 1.7, 0], [-0.6, 2.4, -0.1], [-0.9, 2.9, -0.2]], 0.09, C.bark)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4
      const d = Math.sqrt(i / 15) * 1.5
      k.ball(r(0.55, 0.92), pinks[i % pinks.length], { x: Math.cos(a) * d, y: 3.3 + r(-0.3, 0.9) - d * 0.25, z: Math.sin(a) * d, s: [1, 0.82, 1] }, 10)
    }
  })

const cypress = paint((k) => {
  k.cyl(0.1, 0.14, 0.5, C.bark)
  k.ball(0.75, C.leaf, { y: 2.3, s: [1, 2.6, 1] }, 12)
})

const bush = paint((k) => {
  k.ball(0.6, C.sage, { y: 0.35, s: [1.2, 0.9, 1] }, 10)
  k.ball(0.45, C.leaf, { x: 0.55, y: 0.28, z: 0.15 }, 10)
  for (let i = 0; i < 6; i++) k.blossom(0.13, i % 2 ? C.milk : C.blush, { x: Math.cos(i * 1.2) * 0.5, y: 0.55 + (i % 3) * 0.12, z: 0.42 + (i % 2) * 0.1 })
})

const flower = (petal: string) =>
  paint((k) => {
    k.cyl(0.015, 0.02, 0.42, C.leaf, {}, 5)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      k.ball(0.075, petal, { x: Math.cos(a) * 0.085, y: 0.43, z: Math.sin(a) * 0.085, s: [1, 0.5, 1] }, 5)
    }
    k.ball(0.05, C.butter, { y: 0.46 }, 5)
  })

const house = (wall: string, roof: string, door: string, tall: number) =>
  paint((k) => {
    k.box(4.6, tall, 4, wall, {}, 0.12)
    k.box(4.8, 0.22, 4.2, C.milk, { y: tall * 0.5 })
    const gable = new THREE.Shape().moveTo(-2.8, 0).lineTo(0, 2.1).lineTo(2.8, 0).closePath()
    k.slab(gable, 4.5, roof, { y: tall }, 0.12)
    k.box(0.5, 1.4, 0.5, C.cream, { x: 1.2, y: tall + 0.7, z: -0.6 })
    k.box(1.1, 1.9, 0.12, door, { z: 2.02 }, 0.05)
    k.ball(0.06, C.gold, { x: 0.35, y: 0.95, z: 2.12, mat: 'gold' }, 8)
    for (const y of [tall * 0.5 + 0.7, ...(tall > 5 ? [tall * 0.5 - 1.7] : [])]) {
      for (const x of [-1.35, 1.35]) {
        k.box(1.05, 1.25, 0.1, C.milk, { x, y, z: 2.01 })
        k.box(0.82, 1.02, 0.06, C.light, { x, y: y + 0.11, z: 2.07, mat: 'glow' }, 0.02)
        k.box(0.06, 1, 0.08, C.milk, { x, y: y + 0.1, z: 2.1 }, 0.01)
        k.box(1.25, 0.24, 0.3, C.wood, { x, y: y - 0.2, z: 2.2 })
        for (let i = -2; i <= 2; i++) k.ball(0.14, i % 2 ? C.rose : C.milk, { x: x + i * 0.22, y: y + 0.12, z: 2.26 }, 6)
      }
    }
  })

const lamp = paint((k) => {
  k.cyl(0.18, 0.26, 0.22, C.plum)
  k.cyl(0.05, 0.07, 2.8, C.plum, { y: 0.2 }, 10)
  k.ring(0.28, 0.035, C.plum, { x: 0.28, y: 3 }, Math.PI)
  k.ball(0.24, C.light, { x: 0.56, y: 2.82, mat: 'glow' }, 12)
  k.cone(0.22, 0.2, C.plum, { x: 0.56, y: 3 })
})

export const cloud = (seed: number, size = 1) =>
  paint((k) => {
    const r = seeded(seed)
    for (let i = 0; i < 11; i++) {
      const x = (i / 10 - 0.5) * 7 * size
      const lift = 1 - Math.abs(i / 5 - 1) ** 2
      k.ball((0.8 + lift * 1.1 + r(-0.15, 0.25)) * size, i % 3 ? '#fffafa' : '#ffeef2', { x, y: lift * 0.6 * size, z: r(-0.9, 0.9) * size, s: [1.1, 0.8, 1] }, 14)
    }
  })

/** Petals on the breeze: they wrap around the camera, so a few hundred fill the whole journey. */
function petals(count: number) {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.07)
  shape.bezierCurveTo(0.075, -0.03, 0.065, 0.06, 0, 0.045)
  shape.bezierCurveTo(-0.065, 0.06, -0.075, -0.03, 0, -0.07)
  const base = new THREE.ShapeGeometry(shape, 4)
  const g = new THREE.InstancedBufferGeometry()
  g.index = base.index
  g.setAttribute('position', base.attributes.position)
  const r = seeded(99)
  const seeds = new Float32Array(count * 4).map(() => r())
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 4))
  g.instanceCount = count
  const uniforms = { time: { value: 0 }, eye: { value: new THREE.Vector3() }, gust: { value: 0 }, shade: { value: new THREE.Color('#fff') } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 seed; uniform float time, gust; uniform vec3 eye; varying float tone; varying float fade;
      mat3 turn(vec3 a, float t){ float c=cos(t), s=sin(t), o=1.-c; return mat3(c+a.x*a.x*o,a.x*a.y*o+a.z*s,a.x*a.z*o-a.y*s,a.x*a.y*o-a.z*s,c+a.y*a.y*o,a.y*a.z*o+a.x*s,a.x*a.z*o+a.y*s,a.y*a.z*o-a.x*s,c+a.z*a.z*o); }
      void main(){
        vec3 box = vec3(26., 13., 26.);
        vec3 drift = vec3(time*(.35+seed.w*.5)+sin(time*.6+seed.x*20.)*.5, -time*(.35+seed.y*.4), gust*(.5+seed.z)+sin(time*.4+seed.z*30.)*.5);
        vec3 p = mod(seed.xyz*box + drift - eye, box) - box*.5 + eye;
        tone = seed.w;
        vec3 local = turn(normalize(seed.xyz-.5+.01), time*(1.+seed.y*1.6)+seed.x*9.) * position * (.8+seed.z*.9);
        vec4 view = viewMatrix * vec4(p + local, 1.);
        fade = smoothstep(.6, 2.2, -view.z) * smoothstep(13., 8., -view.z);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 shade; varying float tone; varying float fade;
      void main(){ vec3 c = mix(vec3(.96,.62,.73), vec3(1.,.9,.92), tone); gl_FragColor = vec4(c*shade, fade*.92);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new THREE.Mesh(g, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 3
  return { mesh, uniforms }
}

function heavens() {
  const uniforms = {
    top: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    night: { value: 0 },
    time: { value: 0 },
  }
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 20),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `
        uniform vec3 top, horizon; uniform float night, time; varying vec3 d;
        float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,37.71)))*43758.5); }
        void main(){
          vec3 n = normalize(d);
          vec3 c = mix(horizon, top, smoothstep(-.02, .62, n.y));
          vec3 sun = normalize(vec3(-.3, .3 + night*.07, -1.));
          float a = dot(n, sun);
          c += mix(vec3(1.,.78,.6), vec3(.5,.45,.8), night) * pow(max(a,0.), 22.) * .34;
          float disc = smoothstep(.9972, .9978, a);
          c = mix(c, mix(vec3(1.,.95,.88), vec3(1.,.96,.9), night), disc*(.65+.35*night));
          vec3 g = n*150.; vec3 cell = floor(g); float h = hash(cell);
          float star = step(.9965, h) * smoothstep(.5, .05, length(fract(g)-.5)) * (.65+.35*sin(time*1.6+h*900.));
          c += star * smoothstep(.45, 1., night) * smoothstep(.02, .3, n.y) * 1.3;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, uniforms }
}

function lake() {
  const uniforms = { time: { value: 0 }, deep: { value: new THREE.Color() }, shine: { value: new THREE.Color() } }
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 190).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }`,
      fragmentShader: `
        uniform float time; uniform vec3 deep, shine; varying vec3 w;
        void main(){
          vec3 v = normalize(cameraPosition - w);
          float fresnel = pow(1. - max(v.y, 0.), 3.);
          vec3 c = mix(deep, shine, fresnel);
          float waves = sin(w.z*2.2 + sin(w.x*.5+time*.5)*1.4 + time) * sin(w.x*.9 - time*.6 + sin(w.z*.7)*1.2);
          // A path of moonlight, broken up by the ripples.
          float lane = exp(-pow((w.x - (w.z - cameraPosition.z)*.3 - cameraPosition.x)/(3. + abs(w.z-cameraPosition.z)*.07), 2.));
          c += vec3(1.,.88,.86) * smoothstep(.35, .95, waves) * (.08 + lane*.55);
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.position.set(0, -0.35, shore - 92)
  return { mesh, uniforms }
}

/** Everything that fills the space between the places. */
export function buildNature(lite: boolean) {
  const r = seeded(21)
  const group = new THREE.Group()
  const list: Place[] = []
  const clear = (x: number, z: number) =>
    Math.abs(x) > 4.2 &&
    !(z < -14 && z > -60 && Math.abs(x) < 12) &&
    !(z < -60 && z > STREET_END - 10 && Math.abs(x) < 21) &&
    !(z < STREET_END - 10 && z > places.campus + 30 && Math.abs(x) < 13) &&
    !(Math.abs(z - places.campus) < 13 && Math.abs(x) < 17) &&
    !(z < places.campus + 34 && x > 0 && x < 23)

  const grow = (count: number, spread: number, tries: (x: number, z: number) => boolean, size: [number, number]) => {
    const out: THREE.Matrix4[] = []
    for (let i = 0; i < count; i++) {
      const z = r(34, shore + 1)
      const x = (r() < 0.5 ? -1 : 1) * (4 + r() ** 1.5 * spread)
      if (clear(x, z) && tries(x, z)) out.push(spot(x, land(x, z), z, r(0, 6.28), r(...size)))
    }
    return out
  }
  const many = lite ? 0.45 : 1
  const pink = grow(420 * many, 54, (x) => Math.abs(x) > 7, [0.8, 1.7])
  const pale = grow(260 * many, 54, (x) => Math.abs(x) > 8, [0.8, 1.5])
  // Trees in the gaps between the projects, so the street feels like an avenue.
  for (const p of plots) pink.push(spot(-p.side * 7.2, 0, p.z - 0.5, p.z, 1.05), spot(p.side * 12.6, 0, p.z - 5.4, p.z * 2, 1.1))
  pink.push(spot(-8.5, 0, 6, 0, 1.5), spot(8.8, 0, 5, 2, 1.45), spot(12.5, 0, 11, 4, 1.4), spot(-12.5, 0, 12, 1, 1.3))

  list.push(...byStretch(blossomTree(['#f6b7c9', '#f9cad6', '#f1a1bb'], 3), pink))
  list.push(...byStretch(blossomTree(['#fff0f2', '#fbdde4', '#ffffff'], 8), pale))
  list.push(...byStretch(cypress, grow(170 * many, 56, (x) => Math.abs(x) > 12, [0.9, 1.9])))
  list.push(...byStretch(bush, grow(320 * many, 30, () => true, [0.6, 1.4]), 45, false))
  ;[C.rose, '#ffffff', C.lilac, C.butter, C.coral].forEach((petal) =>
    list.push(...byStretch(flower(petal), grow((lite ? 160 : 620), 17, () => true, [0.8, 1.7]), 30, false)),
  )

  const walls = [
    ['#f9d3d8', '#c98a9f', C.iris, 5.6], ['#fde7c4', '#d99a86', C.berry, 4.6], ['#dccff5', '#9d86c9', C.berry, 6.2],
    ['#d3e8d4', '#c98a9f', C.coral, 5], ['#fbd9c8', '#b98aa8', C.moss, 5.8],
  ] as const
  walls.forEach(([wall, roof, door, tall], v) => {
    const spots: THREE.Matrix4[] = []
    for (let i = 0; i < 26; i++) {
      if (i % walls.length !== v) continue
      const z = -70 - i * 5.5
      spots.push(spot(-17.4 - (i % 3) * 0.5, 0, z, Math.PI / 2), spot(17.4 + (i % 2) * 0.6, 0, z - 2.4, -Math.PI / 2))
    }
    list.push(...byStretch(house(wall, roof, door, tall), spots))
  })
  const lamps: THREE.Matrix4[] = []
  for (let z = -72; z > STREET_END - 8; z -= 15) lamps.push(spot(-4.4, 0, z, 0), spot(4.4, 0, z + 7, Math.PI))
  list.push(...byStretch(lamp, lamps))

  // Clouds: high over the valley, and thick around the balloons, washing line and court.
  const drift = new THREE.Group()
  for (let v = 0; v < 2; v++) {
    const spots: THREE.Matrix4[] = []
    for (let i = 0; i < 26; i++) spots.push(spot((r() < 0.5 ? -1 : 1) * r(22, 90), r(17, 42), r(-10, places.pier - 70), r(-0.3, 0.3), r(0.8, 2.2)))
    for (let i = 0; i < 13; i++) {
      const z = r(places.balloons[0].z - 10, places.court.z - 22)
      spots.push(spot((r() < 0.5 ? -1 : 1) * r(14, 34), r(5, 30), z, r(-0.4, 0.4), r(0.9, 2)))
    }
    drift.add(scatter(cloud(v + 4), spots, false))
  }

  const sky = heavens()
  const water = lake()
  const air = petals(lite ? 130 : 320)
  group.add(ground(), path(), drift, sky.mesh, water.mesh, air.mesh, ...list.map((p) => p.group))
  return { group, places: list, sky, water, air, drift }
}

/** Reused by places that want their own patch of flowers. */
export const planter = (k: Kit, x: number, z: number, color: string, w = 1.2) =>
  k.at({ x, z }, () => {
    k.box(w, 0.5, 0.5, C.milk)
    for (let i = 0; i < 7; i++) {
      const px = (i / 6 - 0.5) * (w - 0.2)
      k.ball(0.17, C.leaf, { x: px, y: 0.55, z: i % 2 ? 0.08 : -0.08 }, 7)
      k.ball(0.11, i % 2 ? color : C.milk, { x: px + 0.04, y: 0.72, z: i % 2 ? 0.14 : -0.04 }, 7)
    }
  })

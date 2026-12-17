import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { projects } from '../data/content'
import { prefersReduced } from '../lib/media'
import { exploringNow, view } from './journey'
import { mats, signs, type Place } from './kit'
import { buildNature } from './nature'
import { balloon, campus, court, pier, washingLine } from './places/evening'
import { cottage, gate, greenhouse } from './places/garden'
import { projectPlace } from './places/projects'
import { buildRail } from './rail'
import { poses, stops } from './route'

const { lerp, clamp, degToRad, radToDeg, smoothstep } = THREE.MathUtils
const breathe = () => new Promise<void>((r) => setTimeout(r))

const DAY = { sun: new THREE.Color('#fff0dd'), ground: new THREE.Color('#f3cfc4') }
const NIGHT = { sun: new THREE.Color('#b9b4ff'), ground: new THREE.Color('#5b4a86'), top: new THREE.Color('#2b2a66'), horizon: new THREE.Color('#a079bd') }

export async function createWorld(canvas: HTMLCanvasElement, lite: boolean, onProgress: (p: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = !lite
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  // Signs and certificates are written in the site's own typefaces.
  await Promise.all([document.fonts.load('40px "Yeseva One"'), document.fonts.load('20px "Figtree Variable"')])

  const scene = new THREE.Scene()
  const fog = new THREE.Fog('#ffeadf', 26, 92)
  scene.fog = fog
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.42
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 420)
  const hemi = new THREE.HemisphereLight('#ffffff', '#f3cfc4', 1.5)
  const sun = new THREE.DirectionalLight('#fff0dd', 2.3)
  sun.castShadow = !lite
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.05
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 })
  const lantern = new THREE.PointLight('#ffc58f', 0, 26, 1.6)
  scene.add(hemi, sun, sun.target, lantern)

  const nature = buildNature(lite)
  scene.add(nature.group)
  onProgress(0.2)
  await breathe()

  const makers: (() => Place)[] = [
    gate, cottage, greenhouse,
    ...projects.map((_, i) => () => projectPlace(i)),
    () => balloon(0), () => balloon(1), washingLine, court, campus, pier,
  ]
  const places: Place[] = [...nature.places]
  for (const [i, make] of makers.entries()) {
    const place = make()
    scene.add(place.group)
    places.push(place)
    onProgress(0.2 + (0.5 * (i + 1)) / makers.length)
    await breathe()
  }

  // Let the driver build its shaders off the main thread before the first frame needs them.
  await renderer.compileAsync(scene, camera)

  const rail = buildRail(poses)
  const sample: number[] = []
  const at = new THREE.Vector3()
  const look = new THREE.Vector3()
  const centre = new THREE.Vector3()
  const orbit = new THREE.Vector3()
  const lastLook = new THREE.Vector3(1e9, 0, 0)
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  const skies = stops.map((s) => ({ top: new THREE.Color(s.sky[0]), horizon: new THREE.Color(s.sky[1]) }))
  const tops = new THREE.Color()
  const horizon = new THREE.Color()

  let width = 1
  let height = 1
  let ratio = Math.min(devicePixelRatio, lite ? 1.3 : 1.5)
  let orbiting = 0
  let yaw = 0
  let pitch = 0
  let reach = 8
  let evening = document.documentElement.dataset.theme === 'dark' ? 1 : 0
  let lastT = -1
  let gust = 0
  let frame = 0
  let spent = 0
  let previous = performance.now()
  let dirty = true
  let alive = true

  const resize = () => {
    width = innerWidth
    height = innerHeight
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    dirty = true
  }

  /** Drop the resolution a step at a time if this device cannot keep up. */
  const pace = (ms: number) => {
    if (ms > 200) return
    spent += ms
    if (++frame < 45) return
    const mean = spent / frame
    frame = spent = 0
    if (mean > 23 && ratio > 0.8) {
      ratio = Math.max(0.8, ratio - 0.2)
      resize()
    }
  }

  function draw(t: number, intro: number, everything = false) {
    const clock = performance.now()
    const ms = clock - previous
    previous = clock
    const still = prefersReduced()
    const wantEvening = document.documentElement.dataset.theme === 'dark' ? 1 : 0
    const exploring = exploringNow()
    if (still && !everything && !dirty && t === lastT && evening === wantEvening && !exploring && orbiting === 0) return
    if (!everything && !still) pace(ms)
    dirty = false
    const ease = still ? 1 : 1 - 0.92 ** (ms / 16.7)
    evening += (wantEvening - evening) * ease
    if (Math.abs(wantEvening - evening) < 0.002) evening = wantEvening
    const time = still ? 4 : clock / 1000

    // Camera
    const [x, y, z, lx, ly, lz, side, fov] = rail(t, sample)
    at.set(x, y, z)
    look.set(lx, ly, lz)
    if (intro > 0) {
      at.y += intro * 15
      at.z += intro * 22
      look.y += intro * 3
    }
    pointer.sx += (pointer.x - pointer.sx) * ease * 0.6
    pointer.sy += (pointer.y - pointer.sy) * ease * 0.6
    if (!still && !lite) {
      at.x += pointer.sx * 0.42
      at.y -= pointer.sy * 0.22
    }
    const here = Math.min(stops.length - 1, Math.max(0, Math.round(t - 0.25)))
    const stop = exploring ? stops.find((s) => s.id === exploring)! : stops[here]
    orbiting += ((exploring ? 1 : 0) - orbiting) * ease * 0.8
    if (orbiting < 0.001) orbiting = 0
    if (orbiting > 0) {
      const [focus, distance] = stop.focus
      centre.set(...focus)
      const base = Math.atan2(stop.leave[0][0] - focus[0], stop.leave[0][2] - focus[2])
      if (orbiting < 0.02) [yaw, pitch, reach] = [0, 0.28, distance]
      yaw += (view.yaw - yaw) * ease * 1.6
      pitch += (view.pitch - pitch) * ease * 1.6
      reach += (distance * view.zoom * (camera.aspect < 0.8 ? 1.25 : 1) - reach) * ease * 1.6
      orbit.set(Math.sin(base + yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(base + yaw) * Math.cos(pitch)).multiplyScalar(reach).add(centre)
      const k = smoothstep(orbiting, 0, 1)
      at.lerp(orbit, k)
      look.lerp(centre, k)
    }
    camera.position.copy(at)
    camera.lookAt(look)
    // Tall screens see a wider slice, and the subject sits above the card instead of beside it.
    const tall = camera.aspect < 1
    const half = Math.tan(degToRad(fov) / 2)
    const slice = lerp(1.02, 0.82, clamp(t * 2, 0, 1)) // Her whole name has to fit across a phone.
    camera.fov = tall ? Math.min(88, radToDeg(2 * Math.atan((half * slice) / camera.aspect))) : fov
    const aside = (1 - orbiting) * (1 - intro)
    camera.setViewOffset(width, height, tall ? 0 : -side * width * 0.17 * aside, tall ? height * (t < 0.6 ? 0.03 : 0.2) * aside : 0, width, height)

    // Light moves from blush morning to a starry night along the way.
    const i = clamp(Math.floor(t - 0.25), 0, stops.length - 2)
    const u = smoothstep(clamp(t - 0.25 - i, 0, 1), 0.2, 1)
    const night = Math.max(lerp(stops[i].night, stops[i + 1].night, u), evening * 0.86)
    tops.copy(skies[i].top).lerp(skies[i + 1].top, u).lerp(NIGHT.top, evening * 0.92)
    horizon.copy(skies[i].horizon).lerp(skies[i + 1].horizon, u).lerp(NIGHT.horizon, evening * 0.85)
    nature.sky.uniforms.top.value.copy(tops)
    nature.sky.uniforms.horizon.value.copy(horizon)
    nature.sky.uniforms.night.value = night
    nature.sky.uniforms.time.value = time
    nature.sky.mesh.position.copy(camera.position)
    fog.color.copy(horizon)
    hemi.color.set('#ffffff').lerp(tops, 0.15 + night * 0.35)
    hemi.groundColor.copy(DAY.ground).lerp(NIGHT.ground, night)
    hemi.intensity = lerp(1.5, 1.25, night)
    sun.color.copy(DAY.sun).lerp(NIGHT.sun, night)
    sun.intensity = lerp(2.3, 0.85, night)
    scene.environmentIntensity = lerp(0.42, 0.25, night)
    mats.glow.color.setScalar(lerp(0.97, 1.1, night))
    for (const s of signs) s.color.setRGB(lerp(1, 0.82, night), lerp(1, 0.78, night), lerp(1, 0.94, night))
    nature.water.uniforms.time.value = time
    nature.water.uniforms.deep.value.copy(tops).multiplyScalar(0.62)
    nature.water.uniforms.shine.value.copy(horizon)
    lantern.intensity = night * 26
    lantern.position.set(stop.focus[0][0] + 0.8, stop.focus[0][1] + 2.4, stop.focus[0][2] + 3)

    // Petals stream past when the visitor moves quickly.
    const speed = lastT < 0 ? 0 : t - lastT
    lastT = t
    if (!still) gust += speed * 2.4
    nature.air.uniforms.time.value = time
    nature.air.uniforms.gust.value = gust
    nature.air.uniforms.eye.value.copy(camera.position)
    nature.air.uniforms.shade.value.set('#ffffff').lerp(tops, night * 0.3)
    nature.drift.position.x = Math.sin(time * 0.03) * 4

    for (const p of places) {
      const ahead = camera.position.z - p.z
      const seen = everything || (ahead < (p.reach ?? 60) && ahead > -(exploring ? 60 : 26))
      p.group.visible = seen
      if (seen) p.tick?.(time, night)
    }

    if (!lite) {
      sun.target.position.copy(look)
      sun.position.copy(look).add(centre.set(-14, 26, 18))
      // Shadows follow the view; every other frame is plenty while things only sway.
      if (frame % 2 === 0 || lastLook.distanceToSquared(look) > 1) renderer.shadowMap.needsUpdate = true
      lastLook.copy(look)
    }
    renderer.render(scene, camera)
  }

  resize()
  // Visit every stop once behind the loading screen, so nothing stutters on first sight.
  for (let i = 0; i < stops.length; i++) {
    draw(i, 0, i === 0)
    onProgress(0.7 + (0.3 * (i + 1)) / stops.length)
    await breathe()
  }
  lastT = -1
  gust = 0
  frame = spent = 0

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / width) * 2 - 1
    pointer.y = (e.clientY / height) * 2 - 1
  }
  addEventListener('resize', resize)
  addEventListener('pointermove', onMove, { passive: true })

  return {
    render: (t: number, intro: number) => alive && draw(t, intro),
    dispose() {
      alive = false
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      renderer.dispose()
    },
  }
}

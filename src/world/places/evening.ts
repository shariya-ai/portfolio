import * as THREE from 'three'
import { awards, certifications, education, experience, media } from '../../data/content'
import { arch, C, heart, label, paint, seeded, write, type Place } from '../kit'
import { cloud, planter } from '../nature'
import { post } from '../post'
import { places } from '../route'
import { racket } from './garden'

const { PI, sin, cos } = Math

/* ---------- Experience: two hot-air balloons ---------- */
export function balloon(i: number): Place {
  const { x, y, z } = places.balloons[i]
  const tones = i ? [C.lilac, C.milk, C.iris] : [C.rose, C.milk, C.coral]
  const group = paint((k) => {
    const gores = 12
    for (let g = 0; g < gores; g++) {
      const slice = new THREE.SphereGeometry(3.1, 8, 24, (g / gores) * PI * 2, (PI * 2) / gores, 0, PI * 0.82)
      const pos = slice.attributes.position
      for (let v = 0; v < pos.count; v++) {
        const py = pos.getY(v)
        if (py < 0) pos.setXYZ(v, pos.getX(v) * (1 + py * 0.035), py * 1.32, pos.getZ(v) * (1 + py * 0.035))
      }
      slice.computeVertexNormals()
      k.add(slice, tones[g % 2 ? 1 : (g / 2) % 2 ? 2 : 0], { y: 5.6, mat: 'gloss' })
    }
    k.ring(1.45, 0.07, C.gold, { y: 2.42, rx: PI / 2, mat: 'gold' })
    for (let s = 0; s < 4; s++) {
      const a = PI / 4 + (s * PI) / 2
      k.tube([[cos(a) * 1.4, 2.4, sin(a) * 1.4], [cos(a) * 0.95, 1.2, sin(a) * 0.95], [cos(a) * 0.82, 0.1, sin(a) * 0.82]], 0.025, C.gold, { mat: 'gold' })
    }
    k.box(1.5, 1, 1.5, C.wood, { y: -0.8 }, 0.22)
    for (let w = 0; w < 4; w++) k.box(1.54, 0.05, 1.54, '#b67d63', { y: -0.65 + w * 0.22 }, 0.02)
    k.box(1.66, 0.18, 1.66, C.milk, { y: 0.14 }, 0.08)
    for (let b = 0; b < 14; b++) k.blossom(0.17, [C.blush, C.milk, C.butter][b % 3], { x: -0.75 + (b % 7) * 0.25, y: 0.2 + (b % 2) * 0.1, z: 0.86 })
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * PI * 2
      k.slab(heart(0.22), 0.06, C.gold, { x: cos(a) * 2.2, y: 3.35, z: sin(a) * 2.2, ry: -a + PI / 2, mat: 'gold' }, 0.02)
    }
    if (i === 0) {
      // Product plans: a rolled map and a clipboard.
      k.cyl(0.08, 0.08, 1, C.milk, { x: 0.4, y: 0.2, rz: -0.35 })
      k.box(0.5, 0.65, 0.05, C.butter, { x: -0.3, y: 0.25, rx: -0.2 })
    } else {
      // Scripts for files and spreadsheets: a laptop and a folder.
      k.box(0.75, 0.5, 0.04, '#ecd9ee', { x: -0.15, y: 0.3, rx: -0.15, mat: 'gloss' })
      k.box(0.66, 0.41, 0.02, '#8fd3b0', { x: -0.15, y: 0.34, z: 0.035, rx: -0.15, mat: 'glow' })
      k.box(0.35, 0.55, 0.1, C.butter, { x: 0.5, y: 0.25, rz: -0.12 })
    }
  })
  const banner = label(
    3,
    0.62,
    (ctx, w, h) => {
      ctx.fillStyle = '#fffafa'
      ctx.beginPath()
      ctx.roundRect(0, 0, w, h, h * 0.3)
      ctx.fill()
      write(ctx, experience[i].org, { x: w / 2, y: h / 2 + 3, width: w * 0.96, size: h * 0.42, color: '#6b3563' })
    },
    { clear: true, ratio: 180 },
  )
  banner.position.set(0, -1.35, 0.8)
  group.add(banner)
  group.position.set(x, y, z)
  return {
    group,
    z,
    reach: 85,
    tick: (time) => {
      group.position.y = y + sin(time * 0.55 + i * 2) * 0.35
      group.rotation.z = sin(time * 0.4 + i) * 0.025
      group.rotation.y = sin(time * 0.22 + i * 3) * 0.16
    },
  }
}

/* ---------- Certifications: pegged on a line between two clouds ---------- */
export function washingLine(): Place {
  const { y, z } = places.line
  const group = new THREE.Group()
  group.position.set(0, y, z)
  const sag = (x: number) => 1.25 - (1 - (x / 9.5) ** 2) * 0.55
  group.add(
    paint((k) => {
      k.tube([-9.5, -6, -3, 0, 3, 6, 9.5].map((x) => [x, sag(x), 0]), 0.025, C.plum)
      for (const x of [-9.5, 9.5]) {
        k.cyl(0.11, 0.14, 4.6, C.milk, { x, y: -3 }, 14)
        k.ball(0.22, C.gold, { x, y: 1.75, mat: 'gold' })
        for (let i = 0; i < 12; i++) k.blossom(0.2, [C.rose, C.milk, C.lilac][i % 3], { x: x + cos(i * 2) * 0.22, y: -2.4 + i * 0.33, z: 0.2, rz: i })
      }
    }),
  )
  for (const x of [-9.5, 9.5]) {
    const puff = cloud(x > 0 ? 51 : 52, 1)
    puff.position.set(x, -3.8, 0)
    group.add(puff)
  }
  const sheets = certifications.map((cert, i) => {
    const x = (i - (certifications.length - 1) / 2) * 2.35
    const sheet = new THREE.Group()
    sheet.position.set(x, sag(x), 0)
    const paper = label(
      2,
      1.45,
      (ctx, w, h) => {
        ctx.fillStyle = ['#fffafa', '#fff4f7', '#fbf6ff'][i % 3]
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = ['#e98aa8', '#9a7fd9', '#7fb48c'][i % 3]
        ctx.lineWidth = w * 0.012
        ctx.strokeRect(w * 0.045, w * 0.045, w * 0.91, h - w * 0.09)
        ctx.lineWidth = w * 0.004
        ctx.strokeRect(w * 0.065, w * 0.065, w * 0.87, h - w * 0.13)
        const small = { x: w / 2, width: w * 0.8, color: '#7d5577', font: 'Figtree Variable' }
        write(ctx, cert.name, { x: w / 2, y: h * 0.38, width: w * 0.76, size: h * 0.15, color: '#5a3258' })
        write(ctx, cert.issuer, { ...small, y: h * 0.67, size: h * 0.088 })
        write(ctx, cert.date, { ...small, y: h * 0.79, size: h * 0.08 })
      },
      { ratio: 256 },
    )
    paper.position.y = -0.78
    paper.castShadow = true
    const pegs = paint((k) => {
      for (const s of [-0.75, 0.75]) k.box(0.07, 0.26, 0.09, [C.rose, C.iris, C.leaf][i % 3], { x: s, y: -0.16 }, 0.02)
      k.blossom(0.13, [C.rose, C.lilac, C.sage][i % 3], { x: 0.78, y: -1.36, z: 0.03 })
    })
    sheet.add(paper, pegs)
    group.add(sheet)
    return sheet
  })
  return {
    group,
    z,
    reach: 70,
    tick: (time) =>
      sheets.forEach((s, i) => {
        s.rotation.x = sin(time * 1.1 + i * 0.8) * 0.1 - 0.03
        s.rotation.z = sin(time * 0.8 + i) * 0.02
      }),
  }
}

/* ---------- Achievements: a rooftop court and three trophies ---------- */
export function court(): Place {
  const { y, z } = places.court
  const group = paint((k) => {
    k.box(17, 26, 15, '#f3d2de', { y: -26.4 }, 0.5)
    for (let f = 0; f < 5; f++) {
      for (let i = 0; i < 5; i++) {
        k.slab(arch(1.5, 2.7), 0.1, C.milk, { x: (i - 2) * 3.1, y: -5 - f * 4.4, z: 7.52 })
        k.slab(arch(1.15, 2.35), 0.1, C.light, { x: (i - 2) * 3.1, y: -4.88 - f * 4.4, z: 7.6, mat: 'glow' }, 0)
      }
    }
    k.box(18, 0.5, 16, C.milk, { y: -0.5 }, 0.18)
    k.box(12.4, 0.06, 8, '#b5d8bd', { z: -0.5 })
    const line = (w: number, d: number, x: number, dz: number) => k.box(w, 0.02, d, C.milk, { x, y: 0.055, z: dz - 0.5 }, 0.005)
    for (const s of [-1, 1]) {
      line(11.6, 0.08, 0, s * 3.4)
      line(11.6, 0.08, 0, s * 2.9)
      line(0.08, 6.8, s * 5.8, 0)
      line(0.08, 6.8, s * 5.2, 0)
      line(0.08, 6.8, s * 1.7, 0)
      line(4.1, 0.08, s * 3.75, 0)
      k.cyl(0.06, 0.07, 1.6, C.plum, { z: -0.5 + s * 3.6 }, 10)
    }
    // Net
    for (let i = 0; i <= 30; i++) k.box(0.012, 0.72, 0.012, C.milk, { y: 0.8, z: -4.1 + i * 0.24 }, 0.003)
    for (let i = 0; i <= 5; i++) k.box(0.012, 0.012, 7.2, C.milk, { y: 0.8 + i * 0.14, z: -0.5 }, 0.003)
    k.box(0.05, 0.08, 7.2, C.rose, { y: 1.5, z: -0.5 }, 0.02)
    k.at({ x: -3.6, y: 0.6, z: 0.4, rz: -0.5, ry: 0.5, s: 1.5 }, () => racket(k, C.rose))
    k.at({ x: 3.6, y: 0.6, z: -1.2, rz: 0.5, ry: -0.4, s: 1.5 }, () => racket(k, C.iris))
    // Balustrade and flowers
    for (let i = 0; i <= 24; i++) k.cyl(0.07, 0.09, 0.8, C.milk, { x: -8.5 + i * 0.71, z: -7.4 }, 8)
    k.box(17.4, 0.14, 0.34, C.milk, { y: 0.8, z: -7.4 })
    for (const x of [-6.5, -3.2, 3.2, 6.5]) planter(k, x, -6.6, C.rose, 2)
  })
  const cups = awards.map((award, i) => {
    const tall = [1.5, 1.9, 1.5][i]
    const stand = new THREE.Group()
    stand.position.set((i - 1) * 3.4, 0, 4.9)
    const cup = paint((k) => {
      k.cyl(0.36, 0.46, 0.16, C.plum, { mat: 'gloss' })
      k.cyl(0.07, 0.2, 0.4, C.gold, { y: 0.16, mat: 'gold' })
      const bowl = [[0.06, 0], [0.28, 0.1], [0.45, 0.4], [0.5, 0.8], [0.44, 0.82], [0.3, 0.35], [0, 0.2]].map(([px, py]) => new THREE.Vector2(px, py))
      k.add(new THREE.LatheGeometry(bowl, 32), C.gold, { y: 0.52, mat: 'gold' })
      for (const s of [-1, 1]) k.ring(0.23, 0.045, C.gold, { x: s * 0.52, y: 1, mat: 'gold' })
      k.slab(heart(0.16), 0.08, C.milk, { y: 0.97, z: 0.48, mat: 'gloss' }, 0.02)
    })
    cup.position.y = tall
    const sign = label(
      2.1,
      0.95,
      (ctx, w, h) => {
        write(ctx, award.place, { x: w / 2, y: h * 0.22, width: w, size: h * 0.34, color: '#c4527f' })
        write(ctx, award.name, { x: w / 2, y: h * 0.68, width: w * 0.95, size: h * 0.19, color: '#5a3258', font: 'Figtree Variable', leading: 1.2 })
      },
      { clear: true, ratio: 200 },
    )
    sign.position.set(0, tall / 2, 1.16)
    stand.add(
      paint((k) => {
        k.cyl(1, 1.05, tall, [C.blush, C.milk, C.lilac][i], {}, 40)
        k.cyl(1.1, 1.1, 0.12, C.milk, { y: tall - 0.08 }, 40)
        k.box(2.2, 1.05, 0.12, '#fffafa', { y: tall / 2 - 0.52, z: 1.08 }, 0.05)
      }),
      sign,
      cup,
    )
    group.add(stand)
    return cup
  })
  // Her event photos, if there are any, hang along the back of the terrace.
  media.eventPhotos.slice(0, 6).forEach((photo, i, all) => {
    const frame = paint((k) => k.box(1.9, 2.1, 0.06, '#fffafa', {}, 0.03))
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.5), new THREE.MeshStandardMaterial({ roughness: 0.8 }))
    picture.position.set(0, 1.2, 0.04)
    frame.add(picture)
    frame.position.set((i - (all.length - 1) / 2) * 2.3, 1.4, -6.9)
    frame.rotation.z = (i % 2 ? 1 : -1) * 0.04
    group.add(frame)
    new THREE.TextureLoader().load(photo.src, (map) => {
      map.colorSpace = THREE.SRGBColorSpace
      picture.material.map = map
      picture.material.needsUpdate = true
    })
  })
  const shuttle = paint((k) => {
    k.ball(0.11, C.milk, { mat: 'gloss' })
    k.cyl(0.115, 0.115, 0.05, C.rose, { y: 0.02 }, 16)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      k.box(0.085, 0.36, 0.012, '#ffffff', { x: cos(a) * 0.15, y: 0.07, z: sin(a) * 0.15, rz: -cos(a) * 0.32, rx: sin(a) * 0.32 }, 0.004)
    }
  })
  shuttle.scale.setScalar(1.7)
  group.add(shuttle)
  group.position.set(0, y, z)
  const before = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  const way = new THREE.Vector3()
  return {
    group,
    z,
    reach: 90,
    tick: (time) => {
      // A slow rally, back and forth over the net.
      const u = (time * 0.42) % 2
      const k = u < 1 ? u : 2 - u
      before.copy(shuttle.position)
      shuttle.position.set(-3.1 + k * 6.2, 1.9 + sin(k * PI) * 2.1, -0.2 - k * 0.6)
      way.copy(before).sub(shuttle.position)
      if (way.lengthSq() > 1e-7) shuttle.quaternion.setFromUnitVectors(up, way.normalize())
      cups.forEach((cup, i) => (cup.rotation.y = sin(time * 0.5 + i) * 0.7))
    },
  }
}

/* ---------- Education: campus, with a tower of books ---------- */
export function campus(): Place {
  const group = paint((k) => {
    k.box(19, 0.5, 9, C.milk, { z: -1 }, 0.1)
    k.box(18, 0.4, 8, C.cream, { y: 0.45, z: -1.3 }, 0.1)
    k.box(16.5, 5.2, 5.5, '#f7d5dc', { y: 0.8, z: -2 }, 0.12)
    k.box(17.4, 0.55, 7.5, C.milk, { y: 5.8, z: -2 }, 0.06)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 2.15
      k.cyl(0.24, 0.28, 4.6, C.milk, { x, y: 0.85, z: 1.6 }, 18)
      k.box(0.75, 0.2, 0.75, C.milk, { x, y: 0.8, z: 1.6 })
      k.box(0.8, 0.26, 0.8, C.milk, { x, y: 5.4, z: 1.6 })
    }
    for (let i = 0; i < 7; i++) {
      const door = i === 3
      k.slab(arch(1.2, 3.1), 0.1, C.milk, { x: (i - 3) * 2.15, y: 1.1, z: 0.78 })
      k.slab(arch(0.95, 2.8), 0.1, door ? C.berry : C.light, { x: (i - 3) * 2.15, y: 1.1, z: 0.84, mat: door ? 'clay' : 'glow' }, 0)
    }
    const pediment = new THREE.Shape().moveTo(-4.2, 0).lineTo(0, 2).lineTo(4.2, 0).closePath()
    k.slab(pediment as THREE.Shape, 1.6, C.blush, { y: 6.45, z: 0.9 }, 0.1)
    k.blossom(0.6, C.milk, { y: 7.25, z: 1.75 })
    // Clock tower
    k.box(3.2, 6, 3.2, '#f9dfe2', { y: 6.2, z: -2.6 }, 0.12)
    k.box(3.7, 0.35, 3.7, C.milk, { y: 12.1, z: -2.6 })
    k.cone(2.5, 3.4, C.iris, { y: 12.4, z: -2.6, ry: PI / 4 }, 4)
    k.ball(0.22, C.gold, { y: 15.9, z: -2.6, mat: 'gold' })
    k.cyl(1.15, 1.15, 0.16, C.milk, { y: 10.3, z: -0.98, rx: PI / 2 }, 40)
    k.ring(1.15, 0.1, C.gold, { y: 10.3, z: -0.85, mat: 'gold' })
    for (let h = 0; h < 12; h++) k.ball(0.06, C.plum, { x: sin((h / 12) * PI * 2) * 0.92, y: 10.3 + cos((h / 12) * PI * 2) * 0.92, z: -0.8 }, 6)
    // Books and a graduation cap, beside the path
    k.at({ x: 3.6, z: 9, ry: -0.35 }, () => {
      const book = (y: number, w: number, h: number, color: string, ry: number) =>
        k.at({ y, ry }, () => {
          k.box(w, h, w * 0.72, color, {}, 0.08)
          k.box(w * 0.97, h - 0.16, w * 0.72, C.milk, { x: 0.06, y: 0.08, z: 0.04 }, 0.03)
        })
      book(0.05, 3.6, 0.6, C.rose, 0.1)
      book(0.65, 3.2, 0.5, C.sage, -0.14)
      book(1.15, 3, 0.62, C.lilac, 0.16)
      book(1.77, 2.6, 0.45, C.butter, -0.05)
      k.cyl(0.78, 0.7, 0.55, C.plum, { y: 2.22 }, 28)
      k.box(2.2, 0.1, 2.2, C.plum, { y: 2.78, ry: 0.6 }, 0.04)
      k.ball(0.1, C.gold, { y: 2.92, mat: 'gold' })
      k.tube([[0, 2.92, 0], [0.8, 2.95, 0.5], [1.22, 2.7, 0.75], [1.25, 2.1, 0.78]], 0.03, C.gold, { mat: 'gold' })
      k.cyl(0.05, 0.13, 0.4, C.gold, { x: 1.25, y: 1.75, z: 0.78, mat: 'gold' })
    })
    for (const x of [-7.6, -5, 8.6]) planter(k, x, 4.4, C.lilac, 2)
  })
  const hands = new THREE.Group()
  hands.add(
    paint((k) => k.box(0.09, 0.85, 0.05, C.plum, {}, 0.02)),
    paint((k) => k.box(0.12, 0.58, 0.05, C.berry, { z: 0.04 }, 0.02)),
  )
  hands.position.set(0, 10.3, -0.78)
  const name = label(8, 0.62, (ctx, w, h) => write(ctx, education[0].school, { x: w / 2, y: h / 2, width: w, size: h * 0.56, color: '#6b3563' }), {
    clear: true,
    ratio: 150,
  })
  name.position.set(0, 6.08, 1.78)
  group.add(hands, name)
  group.position.z = places.campus
  return {
    group,
    z: places.campus,
    reach: 85,
    tick: (time) => {
      hands.children[0].rotation.z = -time * 0.2
      hands.children[1].rotation.z = -time * 0.0167 - 1.2
    },
  }
}

/* ---------- Contact: a letterbox on a moonlit pier ---------- */
export function pier(): Place {
  const group = paint((k) => {
    for (let i = 0; i < 26; i++) k.box(5, 0.14, 0.62, i % 2 ? '#d7a695' : '#cf9a8a', { z: 11.5 - i * 0.68, y: 0.12 }, 0.03)
    for (let i = 0; i < 7; i++) {
      for (const s of [-1, 1]) {
        const z = 11 - i * 2.7
        k.cyl(0.13, 0.15, 3.4, C.milk, { x: s * 2.45, y: -2.2, z }, 12)
        k.ball(0.17, C.gold, { x: s * 2.45, y: 1.28, z, mat: 'gold' }, 12)
        if (i < 6) k.tube([[s * 2.45, 1.05, z], [s * 2.45, 0.7, z - 1.35], [s * 2.45, 1.05, z - 2.7]], 0.03, C.milk)
      }
    }
    // Letterbox
    k.cyl(0.95, 1, 0.22, C.plum, { y: 0.25 }, 40)
    k.cyl(0.78, 0.82, 2, C.rose, { y: 0.45, mat: 'gloss' }, 40)
    k.cyl(0.92, 0.92, 0.18, C.berry, { y: 2.42, mat: 'gloss' }, 40)
    k.ball(0.88, C.rose, { y: 2.58, s: [1, 0.42, 1], mat: 'gloss' }, 28)
    k.ball(0.11, C.gold, { y: 2.98, mat: 'gold' })
    k.box(0.85, 0.2, 0.12, C.berry, { y: 2.02, z: 0.75 })
    k.box(0.7, 0.08, 0.1, '#3b1c38', { y: 2.08, z: 0.79 }, 0.02)
    k.slab(heart(0.3), 0.1, C.milk, { y: 1.28, z: 0.82, mat: 'gloss' }, 0.03)
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * PI * 2
      k.blossom(0.24, [C.milk, C.blush, C.lilac, C.butter][i % 4], { x: cos(a) * 1.1, y: 0.42 + (i % 3) * 0.14, z: sin(a) * 1.1, ry: PI / 2 - a })
      k.ball(0.22, i % 2 ? C.leaf : C.sage, { x: cos(a) * 1.02, y: 0.32, z: sin(a) * 1.02 }, 7)
    }
    // Lantern posts and candles
    for (const s of [-1, 1]) {
      k.cyl(0.06, 0.08, 3, C.plum, { x: s * 2.05, y: 0.2, z: -0.6 }, 10)
      k.box(0.5, 0.62, 0.5, C.light, { x: s * 2.05, y: 3.2, z: -0.6, mat: 'glow' }, 0.1)
      k.cone(0.46, 0.35, C.plum, { x: s * 2.05, y: 3.82, z: -0.6 }, 4)
      for (let c = 0; c < 3; c++) {
        k.cyl(0.11, 0.11, 0.24 + c * 0.12, C.milk, { x: s * (1.5 + c * 0.28), y: 0.25, z: 0.9 + c * 0.2 })
        k.ball(0.055, C.light, { x: s * (1.5 + c * 0.28), y: 0.56 + c * 0.12, z: 0.9 + c * 0.2, s: [1, 1.6, 1], mat: 'glow' }, 8)
      }
    }
    k.at({ x: -1.45, y: 0.26, z: 2.1, ry: 0.5 }, () => {
      for (let i = 0; i < 3; i++) k.box(0.75, 0.04, 0.5, [C.milk, C.blush, C.lilac][i], { y: i * 0.045, ry: i * 0.25 }, 0.01)
    })
  })
  const letter = paint((k) => {
    k.box(0.62, 0.42, 0.035, '#fffafa', {}, 0.015)
    k.slab(heart(0.075), 0.03, C.berry, { y: 0.2, z: 0.03 }, 0.005)
    for (const s of [-1, 1]) k.box(0.36, 0.012, 0.01, C.blush, { x: s * 0.15, y: 0.3, z: 0.02, rz: s * 0.6 }, 0.003)
  })
  group.add(letter)

  // Paper lanterns floating over the water
  const r = seeded(8)
  const lanterns = Array.from({ length: 22 }, (_, i) => {
    const mesh = paint((k) => {
      k.cyl(0.42, 0.3, 0.8, ['#ffd6a8', '#ffc1b5', '#ffe3ae'][i % 3], { mat: 'glow' }, 16)
      k.ring(0.42, 0.03, '#fff3d6', { y: 0.8, rx: PI / 2, mat: 'glow' })
    })
    mesh.position.set((i % 2 ? 1 : -1) * r(3.5, 24), r(1.5, 13), r(-34, -5))
    mesh.userData.y = mesh.position.y
    group.add(mesh)
    return mesh
  })
  group.position.z = places.pier
  return {
    group,
    z: places.pier,
    reach: 80,
    tick: (time) => {
      lanterns.forEach((l, i) => (l.position.y = l.userData.y + sin(time * 0.4 + i) * 0.5))
      const gone = post.sentAt < 0 ? -1 : (performance.now() - post.sentAt) / 1000
      if (gone < 0) {
        letter.position.set(0.95 + sin(time * 0.8) * 0.06, 2.1 + sin(time * 1.2) * 0.09, 1.75)
        letter.rotation.set(0, -0.35, sin(time) * 0.08)
        letter.scale.setScalar(1)
      } else {
        // Posted: it lines up with the slot and slips in.
        const a = Math.min(1, gone / 0.8)
        const b = Math.min(1, Math.max(0, (gone - 0.8) / 0.7))
        letter.position.set(0.95 * (1 - a), 2.1 * (1 - a) + 2.1 * a, 1.75 - a * 0.5 - b * 0.75)
        letter.rotation.set(-PI * 0.5 * a, -0.35 * (1 - a), 0)
        letter.scale.setScalar(b >= 1 ? 0.0001 : 1)
      }
    },
  }
}

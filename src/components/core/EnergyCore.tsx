import { Canvas, extend, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Color, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3 } from 'three'
import { damp } from '../../lib/scroll'
import { useTheme } from '../../lib/theme'

extend({ Mesh, SphereGeometry, ShaderMaterial, PlaneGeometry })

const RADIUS = 1.2

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

/* One sphere, ray-marched: light bends into the glass, then picks up plasma
   filaments, a hot centre and an arc that reaches for the pointer. The entry point
   is solved analytically, so the camera can fly straight through it. */
const fragmentShader = /* glsl */ `
  uniform float uTime, uFade, uLight, uRadius, uSteps;
  uniform vec3 uCenter, uReach, uCyan, uViolet, uLime;
  varying vec3 vWorld;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1)), f.x), f.y),
      f.z);
  }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  void main() {
    vec3 ro = (cameraPosition - uCenter) / uRadius;
    vec3 rd = normalize(vWorld - cameraPosition);
    float b = dot(ro, rd);
    float h = b * b - dot(ro, ro) + 1.0;
    if (h < 0.0) discard;
    float tNear = -b - sqrt(h);
    bool outside = tNear > 0.0;
    vec3 pos = ro + rd * max(tNear, 0.0);
    vec3 n = normalize(pos);
    vec3 dir = outside ? refract(rd, n, 0.8) : rd;
    float pd = dot(pos, dir);
    float len = -pd + sqrt(max(pd * pd - dot(pos, pos) + 1.0, 0.0));

    vec3 col = vec3(0.0);
    const int STEPS = 18;
    float stepLen = len / uSteps;
    float jitter = hash(vec3(gl_FragCoord.xy, 1.0));
    for (int i = 0; i < STEPS; i++) {
      if (float(i) >= uSteps) break;
      vec3 p = pos + dir * stepLen * (float(i) + jitter);
      float r = length(p);
      vec3 q = p;
      q.xz *= rot(uTime * 0.16);
      q.xy *= rot(0.5);
      float f = noise(q * 2.3 + vec3(0.0, uTime * 0.22, 0.0)) * 0.68 + noise(q * 5.1 - uTime * 0.14) * 0.32;
      float ridge = pow(1.0 - abs(2.0 * f - 1.0), 16.0);
      col += mix(uCyan, uViolet, smoothstep(0.15, 0.95, r)) * ridge * smoothstep(1.0, 0.35, r) * 5.0 * stepLen;
      col += uCyan * 0.028 / (r * r + 0.02) * stepLen;

      float along = max(dot(p, uReach), 0.0);
      vec3 wobble = (vec3(noise(p * 4.0 + uTime * 1.6), noise(p * 4.0 + 9.0 - uTime * 1.6), noise(p * 4.0 + 21.0)) - 0.5) * 0.34 * along;
      float d = length(p + wobble - uReach * along);
      col += mix(uCyan, uLime, along) * 0.0055 / (d * d + 0.0016) * smoothstep(0.02, 0.2, along) * 0.45 * stepLen;
    }

    if (outside) {
      float fres = pow(1.0 - max(dot(-rd, n), 0.0), 3.2);
      vec3 rim = mix(uViolet, uCyan, n.y * 0.5 + 0.5);
      rim = mix(rim, uLime, smoothstep(0.55, 1.0, n.x * 0.7 - n.y * 0.6) * 0.6);
      col += rim * fres * 1.15;
      vec3 refl = reflect(rd, n);
      float key = smoothstep(0.93, 0.97, dot(refl, normalize(vec3(-0.5, 0.75, 0.6))));
      float fill = pow(max(dot(refl, normalize(vec3(0.8, -0.4, 0.5))), 0.0), 26.0);
      col += (key * 0.4 + fill * 0.25) * vec3(0.9, 0.95, 1.0) * (1.0 - uLight);
    }

    // As the glow fills the screen, ease it down so the fly-through never flashes.
    col *= mix(0.55, 1.0, (uSteps - 13.0) / 5.0);

    float density = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    if (uLight > 0.5) col = (col / max(max(col.r, max(col.g, col.b)), 1.0));
    else density = max(density, outside ? 0.1 : 0.0);
    gl_FragColor = vec4(col * uFade, density * uFade);
  }
`

const ease = (t: number) => t * t * (3 - 2 * t)
const between = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))))

function Core({ getProgress }: { getProgress: () => number }) {
  const mesh = useRef<Mesh>(null)
  const theme = useTheme()
  const { setDpr, viewport } = useThree()
  const pointer = useRef({ x: 0, y: 0 })
  const perf = useRef({ frames: 0, time: 0, dpr: Math.min(devicePixelRatio, 1.5) })

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFade: { value: 0 },
      uSteps: { value: 18 },
      uLight: { value: 0 },
      uRadius: { value: RADIUS },
      uCenter: { value: new Vector3() },
      uReach: { value: new Vector3(0, 0, 1) },
      uCyan: { value: new Color() },
      uViolet: { value: new Color() },
      uLime: { value: new Color() },
    }),
    [],
  )

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    const material = mesh.current!.material as ShaderMaterial
    const u = material.uniforms
    for (const [uniform, token] of [['uCyan', '--cyan'], ['uViolet', '--violet'], ['uLime', '--lime']]) {
      // The shader writes display colours directly, so skip linear conversion.
      u[uniform].value.setStyle(styles.getPropertyValue(token).trim()).convertLinearToSRGB()
    }
    u.uLight.value = theme === 'light' ? 1 : 0
  }, [theme])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  }, [])

  useFrame(({ camera }, delta) => {
    const m = mesh.current!
    const u = (m.material as ShaderMaterial).uniforms
    const p = getProgress()
    const centre = between(p, 0.05, 0.6)
    const k = damp(0.07)
    const { x, y } = pointer.current
    const home = viewport.width * 0.235
    const targetX = home * (1 - centre) + x * 0.14 * (1 - centre)
    const targetY = (0.12 + y * 0.12) * (1 - centre)
    m.position.x += (targetX - m.position.x) * (centre > 0 ? 1 : k)
    m.position.y += (targetY - m.position.y) * (centre > 0 ? 1 : k)
    camera.position.z = 6 - 5.7 * between(p, 0.4, 0.96)

    // Full screen costs the most and shows the least detail, so march in fewer steps.
    u.uSteps.value = Math.round(18 - 5 * between(p, 0.4, 0.75))
    u.uTime.value += Math.min(delta, 0.05)
    u.uCenter.value.copy(m.position)
    const reach = u.uReach.value as Vector3
    const px = (x * viewport.width) / 2 - m.position.x
    const py = (y * viewport.height) / 2 - m.position.y
    reach.lerp(new Vector3(px, py, 1.1).normalize(), k).normalize()
    const intro = u.uFade.value as number
    const fade = 1 - between(p, 0.8, 1)
    u.uFade.value = p > 0.8 ? fade : intro + (1 - intro) * damp(0.05)

    // Slow machine: trade sharpness for smoothness.
    const s = perf.current
    s.frames++
    s.time += delta
    if (s.frames === 45) {
      if (s.time / 45 > 1 / 42 && s.dpr > 0.6) setDpr((s.dpr *= 0.75))
      s.frames = s.time = 0
    }
  })

  return (
    <mesh ref={mesh} position={[viewport.width * 0.235, 0.12, 0]}>
      <sphereGeometry args={[RADIUS, 48, 32]} />
      <shaderMaterial
        args={[{ uniforms, vertexShader, fragmentShader }]}
        side={BackSide}
        transparent
        premultipliedAlpha
        depthWrite={false}
      />
    </mesh>
  )
}

export default function EnergyCore({ active, getProgress }: { active: boolean; getProgress: () => number }) {
  return (
    <Canvas
      flat
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ fov: 35, position: [0, 0, 6], near: 0.05 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <Core getProgress={getProgress} />
    </Canvas>
  )
}

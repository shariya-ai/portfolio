import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../lib/media'
import { sound } from '../../lib/sound'
import { useTheme } from '../../lib/theme'
import { useInView } from '../../lib/useInView'

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip)

const ROOMS = [
  { name: 'Living room', watts: 420 },
  { name: 'Kitchen', watts: 780 },
  { name: 'Bedroom', watts: 190 },
  { name: 'Study', watts: 310 },
]
const POINTS = 40
const load = (on: boolean[]) => ROOMS.reduce((sum, r, i) => sum + (on[i] ? r.watts : 0), 60)
const jitter = (watts: number) => Math.round(watts * (0.94 + Math.random() * 0.12))

/** A pretend home: switch rooms on and off and watch the load respond. */
export default function EnergyDemo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chart = useRef<Chart | null>(null)
  const [on, setOn] = useState([true, false, true, false])
  const onRef = useRef(on)
  const inView = useInView(canvas)
  const reduced = useReducedMotion()
  const theme = useTheme()

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    const token = (name: string) => styles.getPropertyValue(name).trim()
    const instance = new Chart(canvas.current!, {
      type: 'line',
      data: {
        labels: Array.from({ length: POINTS }, (_, i) => (i === POINTS - 1 ? 'Now' : `${POINTS - 1 - i}s ago`)),
        datasets: [
          {
            data: Array.from({ length: POINTS }, () => jitter(load(onRef.current))),
            borderColor: token('--rose'),
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: token('--rose'),
            pointHoverBorderColor: token('--panel-solid'),
            pointHoverBorderWidth: 2,
            tension: 0.35,
            fill: true,
            backgroundColor: ({ chart: { ctx, chartArea } }) => {
              if (!chartArea) return 'transparent'
              const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
              g.addColorStop(0, `${token('--rose')}44`)
              g.addColorStop(1, `${token('--rose')}00`)
              return g
            },
          },
        ],
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        font: { family: 'Figtree Variable' },
        plugins: {
          tooltip: {
            displayColors: false,
            backgroundColor: token('--panel-solid'),
            titleColor: token('--muted'),
            bodyColor: token('--text'),
            borderColor: token('--rose'),
            borderWidth: 1,
            callbacks: { label: ({ parsed }) => `${parsed.y} W` },
          },
        },
        scales: {
          x: {
            border: { display: false },
            grid: { display: false },
            ticks: { color: token('--muted'), autoSkip: true, maxTicksLimit: 4, maxRotation: 0 },
          },
          y: {
            min: 0,
            max: 2000,
            border: { display: false },
            grid: { color: token('--grid-line') },
            ticks: { color: token('--muted'), stepSize: 500, callback: (v) => `${v} W` },
          },
        },
      },
    })
    chart.current = instance
    return () => instance.destroy()
  }, [theme])

  const push = () => {
    const c = chart.current
    if (!c) return
    const data = c.data.datasets[0].data as number[]
    data.push(jitter(load(onRef.current)))
    data.shift()
    c.update('none')
  }

  useEffect(() => {
    if (!inView || reduced) return
    const timer = setInterval(push, 1000)
    return () => clearInterval(timer)
  }, [inView, reduced])

  const toggle = (i: number) => {
    const next = on.map((v, j) => (j === i ? !v : v))
    onRef.current = next
    setOn(next)
    sound.tap()
    push()
  }

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="font-display text-4xl font-semibold tabular-nums">
          {load(on).toLocaleString('en-IN')} W<span className="ml-3 font-sans text-base font-normal text-muted">drawn now</span>
        </p>
        <p className="rounded-full border border-edge px-3 py-1 text-sm">Simulated data</p>
      </div>
      <div className="relative min-h-44 flex-1">
        <canvas ref={canvas} role="img" aria-label="Line chart of simulated power use over the last 40 seconds" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ROOMS.map((room, i) => (
          <button
            key={room.name}
            type="button"
            aria-pressed={on[i]}
            onClick={() => toggle(i)}
            className="room rounded-2xl p-4 text-left"
          >
            <span aria-hidden className="bulb" />
            <span className="mt-4 block font-medium">{room.name}</span>
            <span className="text-sm text-muted">{on[i] ? `On, ${room.watts} W` : 'Off'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

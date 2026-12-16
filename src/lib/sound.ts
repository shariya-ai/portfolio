/** Synthesised interface sounds. Off until the visitor turns them on. */
import { useSyncExternalStore } from 'react'

let enabled = false
let ctx: AudioContext | null = null
const listeners = new Set<() => void>()

function blip(from: number, to: number, duration: number, volume: number) {
  if (!enabled) return
  ctx ??= new AudioContext()
  void ctx.resume()
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + duration)
  gain.gain.setValueAtTime(volume, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration)
}

export const sound = {
  tap: () => blip(520, 260, 0.07, 0.06),
  powerUp: () => blip(140, 620, 0.32, 0.05),
  toggle() {
    enabled = !enabled
    listeners.forEach((l) => l())
    sound.powerUp()
  },
}

export const useSoundEnabled = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => enabled,
  )

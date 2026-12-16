import { useSyncExternalStore } from 'react'
import { profile } from '../data/content'

let message = ''
let timer = 0
const listeners = new Set<() => void>()
const set = (next: string) => {
  message = next
  listeners.forEach((l) => l())
}

export function toast(text: string) {
  clearTimeout(timer)
  set(text)
  timer = window.setTimeout(() => set(''), 3200)
}

export const useToast = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => message,
  )

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
    toast('Email copied')
  } catch {
    toast(`Copying is blocked here. The address is ${profile.email}`)
  }
}

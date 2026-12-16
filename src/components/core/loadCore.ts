/** Shared by the loader (which waits for it) and the stage (which renders it). */
export const loadCore = () => import('./EnergyCore')

export const hasWebGL = (() => {
  let result: boolean | undefined
  return () => (result ??= !!document.createElement('canvas').getContext('webgl2'))
})()

import { useEffect, useState } from 'react'

let initialized = false
let current = false

function init() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  if (!window.matchMedia) {
    current = false
    return
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  const update = () => {
    current = mq.matches
  }
  mq.addEventListener('change', update)
  update()
}

/** Match live site: respect prefers-reduced-motion. */
export function useReducedMotion() {
  init()
  const [reduced] = useState(() => current)
  useEffect(() => {
    init()
  }, [])
  return reduced
}

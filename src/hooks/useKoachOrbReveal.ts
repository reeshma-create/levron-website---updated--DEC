import { useEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function smoothstep(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

function headerOffset() {
  return (
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--header-offset'),
    ) || 72
  )
}

export function computeKoachOrbState(progress: number) {
  const holdEnd = 0.16
  const expandEnd = 0.62
  const expandT = smoothstep(clamp((progress - holdEnd) / (expandEnd - holdEnd), 0, 1))
  const stageT = smoothstep(clamp((progress - 0.46) / 0.38, 0, 1))

  return {
    progress,
    expandT,
    ballScale: 1 + expandT * 16,
    labelOpacity: 1 - smoothstep(expandT * 1.05),
    veilOpacity: expandT,
    stageOpacity: stageT,
    creamOpacity: 1 - stageT,
  }
}

type Options = {
  /** Scroll-driven pin (legacy). */
  mode?: 'scroll' | 'auto'
  /** Start the auto orb expansion (video finished). */
  autoStart?: boolean
  /** Fired when auto animation reaches full white. */
  onComplete?: () => void
}

const AUTO_MS = 2800

/** Koach-style — two orbs expand to fill the viewport. */
export function useKoachOrbReveal(
  pinRef: RefObject<HTMLElement | null>,
  { mode = 'scroll', autoStart = false, onComplete }: Options = {},
) {
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reduced) {
      setProgress(1)
      if (autoStart) onComplete?.()
      return
    }

    if (mode === 'auto' && autoStart) {
      const start = performance.now()
      let raf = 0
      let done = false

      const tick = (now: number) => {
        const t = clamp((now - start) / AUTO_MS, 0, 1)
        setProgress(t)
        if (t < 1) {
          raf = requestAnimationFrame(tick)
          return
        }
        if (!done) {
          done = true
          onComplete?.()
        }
      }

      raf = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(raf)
    }

    if (mode !== 'scroll') return

    const pin = pinRef.current
    if (!pin) return

    let raf = 0
    let lenis: typeof window.__levronLenis | undefined

    const measure = () => {
      const travel = Math.max(window.innerHeight * 1.1, 480)
      pin.style.height = `${window.innerHeight + travel}px`
      update()
    }

    const update = () => {
      const header = headerOffset()
      const range = Math.max(1, pin.offsetHeight - window.innerHeight)
      const scrolled = clamp(-pin.getBoundingClientRect().top + header, 0, range)
      setProgress(scrolled / range)
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      requestAnimationFrame(attachLenis)
    }
    attachLenis()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      lenis?.off('scroll', onScroll)
      pin.style.height = ''
    }
  }, [pinRef, reduced, mode, autoStart, onComplete])

  return computeKoachOrbState(progress)
}

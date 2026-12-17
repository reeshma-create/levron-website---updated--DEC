import { useEffect, type RefObject } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export type FloatIdleOptions = {
  /** Vertical drift in px (peak). */
  y?: number
  /** Horizontal drift in px (peak). */
  x?: number
  /** Full loop duration in seconds. */
  duration?: number
  delay?: number
  /** When false, motion pauses (e.g. offscreen). */
  active?: boolean
}

/** Idle float keyframes — transform only, paused when inactive or reduced-motion. */
export function useFloatIdle(options: FloatIdleOptions = {}) {
  const reduced = useReducedMotion()
  const y = options.y ?? 8
  const x = options.x ?? 2
  const duration = options.duration ?? 5.8
  const delay = options.delay ?? 0
  const active = options.active !== false

  if (reduced || !active || (y === 0 && x === 0)) {
    return {
      animate: { x: 0, y: 0 },
      transition: { duration: 0.2 },
    }
  }

  return {
    animate: {
      y: [0, -y, 0, y * 0.55, 0],
      x: x ? [0, x, 0, -x * 0.7, 0] : 0,
    },
    transition: {
      duration,
      delay,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  }
}

/**
 * Scroll progress 0→1 while `ref` travels through the viewport
 * (start hits bottom → end hits top). Driven by window + Lenis scroll.
 */
export function useScrollLinkedProgress(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
): MotionValue<number> {
  const progress = useMotionValue(0)

  useEffect(() => {
    if (!enabled) {
      progress.set(0)
      return
    }

    let raf = 0
    let lenis: NonNullable<typeof window.__levronLenis> | undefined
    let tries = 0

    const measure = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      // 0 when top at viewport bottom; 1 when bottom at viewport top
      const p = (vh - rect.top) / (vh + Math.max(rect.height, 1))
      progress.set(Math.min(1, Math.max(0, p)))
    }

    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      if (tries++ < 60) requestAnimationFrame(attachLenis)
    }
    attachLenis()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      lenis?.off('scroll', onScroll)
    }
  }, [enabled, progress, ref])

  return progress
}

/** Staggered scroll-depth in px for card grids (noticeable, still premium). */
export function cardDepth(index = 0, base = 14) {
  return Math.min(28, base + (index % 3) * 7)
}

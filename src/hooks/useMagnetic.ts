import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Subtle magnetic pull toward cursor for premium buttons (fine pointer only). */
export function useMagnetic<T extends HTMLElement>(
  ref: RefObject<T | null>,
  strength = 18,
) {
  const reduced = useReducedMotion()
  const frame = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let mx = 0
    let my = 0
    let cx = 0
    let cy = 0
    let active = false

    const stop = () => {
      if (frame.current) {
        cancelAnimationFrame(frame.current)
        frame.current = 0
      }
      active = false
    }

    const tick = () => {
      cx += (mx - cx) * 0.18
      cy += (my - cy) * 0.18
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
      const settled = Math.abs(mx - cx) < 0.035 && Math.abs(my - cy) < 0.035
      if (settled && mx === 0 && my === 0) {
        el.style.transform = ''
        stop()
        return
      }
      frame.current = requestAnimationFrame(tick)
    }

    const start = () => {
      if (active) return
      active = true
      frame.current = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - (rect.left + rect.width / 2)
      const y = e.clientY - (rect.top + rect.height / 2)
      mx = (x / rect.width) * strength
      my = (y / rect.height) * strength
      start()
    }
    const onLeave = () => {
      mx = 0
      my = 0
      start()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      stop()
      el.style.transform = ''
    }
  }, [ref, strength, reduced])
}

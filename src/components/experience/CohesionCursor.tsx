import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const DESKTOP_MQ = '(min-width: 901px) and (hover: hover) and (pointer: fine)'

/** Cohesion-style green dot cursor (replaces template orange). */
export function CohesionCursor() {
  const reduced = useReducedMotion()
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduced) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    const mq = window.matchMedia(DESKTOP_MQ)
    let x = 0
    let y = 0
    let rx = 0
    let ry = 0
    let raf = 0

    const paint = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(paint)
    }

    const onMove = (e: MouseEvent) => {
      const inZone =
        document.body.classList.contains('is-cohesion-zone') ||
        document.body.classList.contains('is-shinta-zone')
      if (!inZone || !mq.matches) return
      x = e.clientX
      y = e.clientY
    }

    paint()
    window.addEventListener('mousemove', onMove, { passive: true })

    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  if (reduced) return null

  return (
    <div className="cohesion-cursor" aria-hidden>
      <div ref={ringRef} className="cohesion-cursor__ring" />
      <div ref={dotRef} className="cohesion-cursor__dot" />
    </div>
  )
}

import { useEffect, useState, type RefObject } from 'react'
import { useSpring, type MotionValue } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export type SectionCursorParallax = {
  springX: MotionValue<number>
  springY: MotionValue<number>
  springZoom: MotionValue<number>
  rotateX: MotionValue<number>
  rotateY: MotionValue<number>
  active: boolean
  reduced: boolean
  pointer: { x: number; y: number }
}

/** Prypco-style zoom — close idle, pull back on cursor. */
export function useSectionCursorParallax(
  sectionRef: RefObject<HTMLElement | null>,
): SectionCursorParallax {
  const reduced = useReducedMotion()
  const [mobile, setMobile] = useState(false)
  const [active, setActive] = useState(false)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  const zoomIdle = mobile ? 1.12 : 1.38
  const zoomActive = mobile ? 0.9 : 0.82

  const springX = useSpring(0, { stiffness: 88, damping: 26, mass: 0.35 })
  const springY = useSpring(0, { stiffness: 88, damping: 26, mass: 0.35 })
  const springZoom = useSpring(zoomIdle, { stiffness: 70, damping: 22, mass: 0.38 })
  const rotateY = useSpring(0, { stiffness: 78, damping: 24, mass: 0.36 })
  const rotateX = useSpring(0, { stiffness: 78, damping: 24, mass: 0.36 })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (reduced) return
    springZoom.set(active ? zoomActive : zoomIdle)
  }, [active, reduced, springZoom, zoomIdle, zoomActive])

  useEffect(() => {
    if (reduced) return

    const onMove = (e: PointerEvent) => {
      const el = sectionRef.current
      if (!el) return

      const rect = el.getBoundingClientRect()
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom

      setActive(inside)

      if (!inside) {
        setPointer({ x: 0, y: 0 })
        springX.set(0)
        springY.set(0)
        rotateY.set(0)
        rotateX.set(0)
        springZoom.set(zoomIdle)
        return
      }

      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      setPointer({ x: nx, y: ny })
      springX.set(nx)
      springY.set(ny)
      rotateY.set(nx * 4.5)
      rotateX.set(ny * -3)
      springZoom.set(zoomActive)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced, sectionRef, springX, springY, springZoom, rotateX, rotateY, zoomIdle, zoomActive])

  return { springX, springY, springZoom, rotateX, rotateY, active, reduced, pointer }
}

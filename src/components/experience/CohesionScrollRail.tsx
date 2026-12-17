import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Props = {
  rootRef: RefObject<HTMLElement | null>
}

/** Right-edge scroll rail with green dot — Cohesion template, LEVRON green. */
export function CohesionScrollRail({ rootRef }: Props) {
  const reduced = useReducedMotion()
  const dotRef = useRef<HTMLSpanElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (reduced) return

    const dot = dotRef.current
    const fill = fillRef.current
    const root = rootRef.current
    if (!dot || !fill || !root) return

    let raf = 0
    const update = () => {
      if (!document.body.classList.contains('is-cohesion-zone')) {
        dot.style.opacity = '0'
        fill.style.height = '0%'
        return
      }

      dot.style.opacity = '1'
      const rect = root.getBoundingClientRect()
      const scrollY = window.__levronLenis?.scroll ?? window.scrollY
      const top = scrollY + rect.top
      const height = root.offsetHeight
      const vh = window.innerHeight || 1
      const range = Math.max(1, height - vh * 0.35)
      const local = Math.min(range, Math.max(0, scrollY - top + vh * 0.2))
      const p = local / range
      fill.style.height = `${p * 100}%`
      dot.style.top = `${p * 100}%`
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.__levronLenis?.on('scroll', onScroll)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.__levronLenis?.off('scroll', onScroll)
    }
  }, [rootRef, reduced])

  if (reduced) return null

  return (
    <div className="cohesion-scroll-rail" aria-hidden>
      <span ref={fillRef} className="cohesion-scroll-rail__fill" />
      <span ref={dotRef} className="cohesion-scroll-rail__dot" />
    </div>
  )
}

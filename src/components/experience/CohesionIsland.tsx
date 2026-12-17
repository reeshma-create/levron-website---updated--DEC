import { useEffect, useRef, type ReactNode } from 'react'
import { CohesionCursor } from '@/components/experience/CohesionCursor'
import { CohesionScrollRail } from '@/components/experience/CohesionScrollRail'

/** Light Cohesion island — continues after Growth with shared cursor + scroll rail. */
export function CohesionIsland({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const sync = () => {
      const rect = root.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const inZone = rect.top < vh * 0.72 && rect.bottom > vh * 0.18
      document.body.classList.toggle('is-cohesion-zone', inZone)
    }

    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    const lenis = window.__levronLenis
    lenis?.on('scroll', sync)

    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      lenis?.off('scroll', sync)
      document.body.classList.remove('is-cohesion-zone')
    }
  }, [])

  return (
    <div ref={rootRef} className="cohesion-island">
      <CohesionCursor />
      <CohesionScrollRail rootRef={rootRef} />
      {children}
    </div>
  )
}

import { useEffect, useRef, type ReactNode } from 'react'
import { CohesionCursor } from '@/components/experience/CohesionCursor'

/**
 * Shinta-template effects zone — Why LEVRON → Calculator.
 * Enables custom cursor + shared appear/scroll grammar. No content changes.
 */
export function ShintaExperience({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const sync = () => {
      const rect = root.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const inZone = rect.top < vh * 0.78 && rect.bottom > vh * 0.1
      document.body.classList.toggle('is-shinta-zone', inZone)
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
      document.body.classList.remove('is-shinta-zone', 'is-cohesion-zone')
    }
  }, [])

  return (
    <div ref={rootRef} className="shinta-experience">
      <CohesionCursor />
      {children}
    </div>
  )
}

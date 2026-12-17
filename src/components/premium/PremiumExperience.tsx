import { useEffect, useRef, type ReactNode } from 'react'

/** Cream premium island — activates after Growth; does not affect hero/growth. */
export function PremiumExperience({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const sync = () => {
      const rect = root.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const inZone = rect.top < vh * 0.75 && rect.bottom > vh * 0.12
      document.body.classList.toggle('is-premium-zone', inZone)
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
      document.body.classList.remove('is-premium-zone')
    }
  }, [])

  return (
    <div ref={rootRef} className="premium-experience">
      {children}
    </div>
  )
}

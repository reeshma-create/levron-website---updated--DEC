import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { isPageScrollLocked } from '@/hooks/useLockPageScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'

declare global {
  interface Window {
    __levronLenis?: Lenis
  }
}

export function useCinematicScroll(enabled: boolean) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) return

    // Native momentum on phones/tablets — Lenis on top feels sticky and fights the OS.
    const coarse =
      window.matchMedia('(max-width: 1024px)').matches ||
      window.matchMedia('(hover: none) and (pointer: coarse)').matches
    if (coarse) return

    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1,
      wheelMultiplier: 0.9,
      lerp: 0.16,
      autoRaf: true,
      allowNestedScroll: true,
      prevent: (node) =>
        isPageScrollLocked() ||
        Boolean(node.closest('.enquiry-modal, [data-lenis-prevent]')),
    })

    window.__levronLenis = lenis
    document.documentElement.classList.add('is-cinematic-scroll')

    const onVisibility = () => {
      if (document.hidden || document.documentElement.classList.contains('is-page-scroll-locked')) {
        lenis.stop()
        return
      }
      lenis.start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      lenis.destroy()
      delete window.__levronLenis
      document.documentElement.classList.remove('is-cinematic-scroll')
    }
  }, [enabled, reduced])
}

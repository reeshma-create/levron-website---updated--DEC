import { useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function useCinematicScenes(enabled: boolean) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) return

    // Journey sections live under `.cine-journey`, not as direct main children.
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        'main.site-main .cine-journey > section, main.site-main .cine-journey > .india-cine, main.site-main .premium-experience .bim-section',
      ),
    )

    const mobile = window.matchMedia('(max-width: 1024px)').matches

    sections.forEach((el) => {
      el.classList.add('cine-scene')
      // Sticky portal pins break if a parent has transform.
      const isPin = el.classList.contains('portal-lux') || el.id === 'portal'
      if (!mobile && !isPin) el.classList.add('fof-slide')
    })

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          const on = entry.isIntersecting && entry.intersectionRatio > 0.15
          el.classList.toggle('cine-scene--active', on)
          el.classList.toggle('fof-slide--in', on)
          if (entry.isIntersecting) el.classList.add('cine-scene--seen', 'fof-slide--seen')
        }
      },
      { threshold: [0, 0.15, 0.4, 0.75], rootMargin: '-8% 0px -12% 0px' },
    )

    sections.forEach((el) => io.observe(el))

    const bar = document.querySelector<HTMLElement>('.scroll-line__inner')
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (!bar) return
        const vh = window.innerHeight || 1
        const y = window.__levronLenis?.scroll ?? window.scrollY
        const max = document.documentElement.scrollHeight - vh
        const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
        bar.style.width = `${progress * 100}%`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const lenis = window.__levronLenis
    lenis?.on('scroll', onScroll)
    onScroll()

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      lenis?.off('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [enabled, reduced])
}

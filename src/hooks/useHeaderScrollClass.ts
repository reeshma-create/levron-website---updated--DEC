import { useEffect } from 'react'

/** Adds a scrolled class to the header for subtle depth. */
export function useHeaderScrollClass() {
  useEffect(() => {
    const header = document.querySelector('.site-header')
    if (!header) return

    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const y = window.__levronLenis?.scroll ?? window.scrollY
        header.classList.toggle('is-scrolled', y > 24)
      })
    }

    onScroll()
    const lenis = window.__levronLenis
    lenis?.on('scroll', onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (raf) cancelAnimationFrame(raf)
      lenis?.off('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
}

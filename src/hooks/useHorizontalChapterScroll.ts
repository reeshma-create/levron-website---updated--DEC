import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const DESKTOP_MQ = '(min-width: 901px) and (hover: hover) and (pointer: fine)'

export type HorizontalScrollOptions = {
  /**
   * Fixed vertical scroll travel while pinned, in viewport units.
   * Use 1 for one full-screen scroll per strip (Growth = 3 acts × 1vh).
   */
  pinTravelVh?: number
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function headerOffset() {
  return (
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--header-offset'),
    ) || 72
  )
}

/**
 * Desktop: sticky pin + page scroll drives a horizontal chapter track.
 * With pinTravelVh, vertical distance is capped (not 1:1 with horizontal overflow).
 */
export function useHorizontalChapterScroll(
  pinRef: RefObject<HTMLElement | null>,
  stickyRef: RefObject<HTMLElement | null>,
  trackRef: RefObject<HTMLElement | null>,
  options?: HorizontalScrollOptions,
) {
  const reduced = useReducedMotion()
  const activeRef = useRef(false)
  const pinTravelVh = options?.pinTravelVh

  useEffect(() => {
    const pin = pinRef.current
    const sticky = stickyRef.current
    const track = trackRef.current
    if (!pin || !sticky || !track || reduced) return

    const desktopMq = window.matchMedia(DESKTOP_MQ)
    let raf = 0
    let lenis: typeof window.__levronLenis | undefined

    const measure = () => {
      if (!desktopMq.matches) {
        activeRef.current = false
        pin.style.height = ''
        track.style.transform = ''
        pin.classList.remove('is-hscroll-active')
        track.style.willChange = ''
        return
      }

      activeRef.current = true
      pin.classList.add('is-hscroll-active')

      const viewportW = (track.parentElement ?? sticky).clientWidth
      const overflow = Math.max(0, track.scrollWidth - viewportW)
      const header = headerOffset()
      const stickyH = sticky.offsetHeight

      if (pinTravelVh != null) {
        const travel = Math.max(280, (window.innerHeight - header) * pinTravelVh)
        pin.style.height = `${stickyH + travel}px`
      } else {
        pin.style.height = `${stickyH + overflow}px`
      }

      update()
    }

    const update = () => {
      if (!activeRef.current) return

      const viewportW = (track.parentElement ?? sticky).clientWidth
      const overflow = Math.max(0, track.scrollWidth - viewportW)
      if (overflow <= 0) {
        track.style.transform = 'translate3d(0,0,0)'
        track.style.willChange = ''
        return
      }

      const header = headerOffset()
      const range = Math.max(1, pin.offsetHeight - sticky.offsetHeight)
      const scrolled = clamp(-pin.getBoundingClientRect().top + header, 0, range)
      const progress = scrolled / range
      track.style.willChange = 'transform'
      track.style.transform = `translate3d(${-progress * overflow}px, 0, 0)`
    }

    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        update()
      })
    }

    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        raf = 0
        measure()
      })
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      requestAnimationFrame(attachLenis)
    }
    attachLenis()

    const onMq = () => measure()
    desktopMq.addEventListener('change', onMq)

    let ro: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => onResize())
      ro.observe(track)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      desktopMq.removeEventListener('change', onMq)
      lenis?.off('scroll', onScroll)
      ro?.disconnect()
      pin.style.height = ''
      track.style.transform = ''
      track.style.willChange = ''
      pin.classList.remove('is-hscroll-active')
    }
  }, [pinRef, stickyRef, trackRef, reduced, pinTravelVh])
}

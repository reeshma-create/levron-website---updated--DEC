import { useEffect, useRef, useState, useCallback, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const DESKTOP_MQ = '(min-width: 901px) and (hover: hover) and (pointer: fine)'

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function smoothstep(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/**
 * Cohesion flow — segmented vertical scroll drives snapped horizontal panels.
 */
export function useCohesionFlowScroll(
  pinRef: RefObject<HTMLElement | null>,
  stickyRef: RefObject<HTMLElement | null>,
  trackRef: RefObject<HTMLElement | null>,
  panelCount: number,
) {
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const [slideProgress, setSlideProgress] = useState(0)
  const activeRef = useRef(false)

  const applyState = useCallback(
    (idx: number, p: number, local: number) => {
      const next = clamp(idx, 0, Math.max(0, panelCount - 1))
      setActive((prev) => (prev === next ? prev : next))
      setProgress(p)
      setSlideProgress(local)
    },
    [panelCount],
  )

  useEffect(() => {
    const pin = pinRef.current
    const sticky = stickyRef.current
    const track = trackRef.current
    if (!pin || !sticky || !track || reduced || panelCount < 1) return

    const desktopMq = window.matchMedia(DESKTOP_MQ)
    let raf = 0
    let lenis: typeof window.__levronLenis | undefined

    const measure = () => {
      if (!desktopMq.matches) {
        activeRef.current = false
        pin.style.height = ''
        track.style.transform = ''
        pin.classList.remove('is-cohesion-active')
        applyState(0, 0, 0)
        return
      }

      activeRef.current = true
      pin.classList.add('is-cohesion-active')
      const viewportW = (track.parentElement ?? sticky).clientWidth
      const overflow = Math.max(0, track.scrollWidth - viewportW)
      const scrollBoost = 1.55
      pin.style.height = `${sticky.offsetHeight + overflow * scrollBoost}px`
      update()
    }

    const update = () => {
      if (!activeRef.current) return

      const viewportW = (track.parentElement ?? sticky).clientWidth
      const overflow = Math.max(0, track.scrollWidth - viewportW)
      if (overflow <= 0) {
        track.style.transform = 'translate3d(0,0,0)'
        applyState(0, 0, 0)
        return
      }

      const header =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--header-offset'),
        ) || 72
      const range = Math.max(1, pin.offsetHeight - sticky.offsetHeight)
      const scrolled = clamp(-pin.getBoundingClientRect().top + header, 0, range)
      const raw = scrolled / range

      const segment = 1 / panelCount
      const idx = Math.min(panelCount - 1, Math.max(0, Math.floor(raw / segment)))
      const local = segment > 0 ? (raw - idx * segment) / segment : 0
      const easedLocal = smoothstep(local)

      const panelProgress = (idx + easedLocal) / Math.max(1, panelCount - 1)
      const x = panelCount > 1 ? panelProgress * overflow : 0
      track.style.transform = `translate3d(${-x}px, 0, 0)`

      applyState(idx, raw, easedLocal)
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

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

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(track)
    ro?.observe(sticky)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      desktopMq.removeEventListener('change', onMq)
      lenis?.off('scroll', onScroll)
      ro?.disconnect()
      pin.style.height = ''
      track.style.transform = ''
      pin.classList.remove('is-cohesion-active')
    }
  }, [pinRef, stickyRef, trackRef, panelCount, reduced, applyState])

  return { active, progress, slideProgress, panelCount }
}

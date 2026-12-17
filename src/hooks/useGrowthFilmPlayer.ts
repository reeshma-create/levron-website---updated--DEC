import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const SLIDE_MS = 3000
const SCROLL_PAUSE_PX = 8

/** Button-driven growth film — 3s per slide, zoom-out on active panel. */
export function useGrowthFilmPlayer(
  trackRef: RefObject<HTMLElement | null>,
  viewportRef: RefObject<HTMLElement | null>,
  panelCount: number,
  onComplete?: () => void,
) {
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const lastScrollY = useRef(0)
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const progress = panelCount > 1 ? active / (panelCount - 1) : 0

  const paint = useCallback(
    (index: number) => {
      const track = trackRef.current
      const viewport = viewportRef.current
      if (!track || !viewport) return
      const overflow = Math.max(0, track.scrollWidth - viewport.clientWidth)
      const p = panelCount > 1 ? index / (panelCount - 1) : 0
      track.style.transform = overflow > 0 ? `translate3d(${-p * overflow}px, 0, 0)` : 'translate3d(0,0,0)'
    },
    [trackRef, viewportRef, panelCount],
  )

  useEffect(() => {
    paint(active)
  }, [active, paint])

  const finishFilm = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setPlaying(false)
    setFinished(true)
    onCompleteRef.current?.()
  }, [])

  useEffect(() => {
    if (!playing || reduced) return
    const id = window.setInterval(() => {
      setActive((prev) => {
        if (prev >= panelCount - 1) {
          finishFilm()
          return prev
        }
        return prev + 1
      })
    }, SLIDE_MS)
    return () => window.clearInterval(id)
  }, [playing, reduced, panelCount, finishFilm])

  const pause = useCallback(() => setPlaying(false), [])

  useEffect(() => {
    if (!playing) return

    const currentY = () => window.__levronLenis?.scroll ?? window.scrollY
    lastScrollY.current = currentY()

    const onScroll = () => {
      const y = currentY()
      if (Math.abs(y - lastScrollY.current) >= SCROLL_PAUSE_PX) {
        pause()
      }
      lastScrollY.current = y
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', pause, { passive: true })
    window.addEventListener('touchmove', pause, { passive: true })

    let lenis: typeof window.__levronLenis | undefined
    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      requestAnimationFrame(attachLenis)
    }
    attachLenis()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', pause)
      window.removeEventListener('touchmove', pause)
      lenis?.off('scroll', onScroll)
    }
  }, [playing, pause])

  const play = useCallback(() => {
    if (finished || active >= panelCount - 1) {
      completedRef.current = false
      setFinished(false)
      setActive(0)
    }
    setPlaying(true)
  }, [finished, active, panelCount])

  const togglePlay = useCallback(() => {
    if (playing) {
      pause()
      return
    }
    play()
  }, [playing, pause, play])

  const next = useCallback(() => {
    setPlaying(false)
    setActive((prev) => Math.min(panelCount - 1, prev + 1))
  }, [panelCount])

  const prev = useCallback(() => {
    setPlaying(false)
    setActive((prev) => Math.max(0, prev - 1))
  }, [])

  return {
    active,
    progress,
    playing,
    finished,
    panelCount,
    play,
    pause,
    togglePlay,
    next,
    prev,
    slideMs: SLIDE_MS,
  }
}

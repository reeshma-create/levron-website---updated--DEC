import { useEffect, useState, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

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

const TRAVEL_VH = 3.4

/** Scroll progress 0→1 through pinned Real Estate environment. */
export function useRealEstateScrollStory(
  pinRef: RefObject<HTMLElement | null>,
  chapterCount: number,
) {
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const pin = pinRef.current
    if (!pin || reduced) {
      setProgress(reduced ? 1 : 0)
      return
    }

    let raf = 0
    let lenis: typeof window.__levronLenis | undefined

    const measure = () => {
      const travel = Math.max(window.innerHeight * TRAVEL_VH, 640)
      pin.style.height = `${window.innerHeight + travel}px`
      update()
    }

    const update = () => {
      const header = headerOffset()
      const range = Math.max(1, pin.offsetHeight - window.innerHeight)
      const scrolled = clamp(-pin.getBoundingClientRect().top + header, 0, range)
      setProgress(scrolled / range)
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

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      lenis?.off('scroll', onScroll)
      pin.style.height = ''
    }
  }, [pinRef, reduced])

  const chapterIndex = Math.min(
    chapterCount - 1,
    Math.floor(progress * chapterCount),
  )
  const chapterT = clamp(progress * chapterCount - chapterIndex, 0, 1)

  return {
    progress,
    chapterIndex,
    chapterT,
    chapterCount,
  }
}

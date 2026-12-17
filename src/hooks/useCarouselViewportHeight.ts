import type { RefObject } from 'react'
import { useLayoutEffect } from 'react'

/** Measure full slide content height (includes margins; adds room for shadows/CTAs). */
export function measureCarouselSlideHeight(slide: HTMLElement): number {
  const styles = getComputedStyle(slide)
  const marginBottom = Number.parseFloat(styles.marginBottom) || 0
  const contentHeight = Math.max(slide.scrollHeight, slide.offsetHeight, slide.getBoundingClientRect().height)
  return Math.ceil(contentHeight + marginBottom + 12)
}

export function useCarouselViewportHeight(
  viewportRef: RefObject<HTMLDivElement | null>,
  slideRefs: RefObject<Array<HTMLElement | null>>,
  slide: number,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    if (!enabled) {
      viewport.style.removeProperty('height')
      return
    }

    const activeSlide = slideRefs.current?.[slide]
    if (!activeSlide) return

    const syncHeight = () => {
      viewport.style.height = `${measureCarouselSlideHeight(activeSlide)}px`
    }

    const syncAfterPaint = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(syncHeight)
      })
    }

    syncAfterPaint()

    const observer = new ResizeObserver(syncAfterPaint)
    observer.observe(activeSlide)

    const images = activeSlide.querySelectorAll('img')
    images.forEach((img) => {
      if (!img.complete) img.addEventListener('load', syncAfterPaint, { once: true })
    })

    window.addEventListener('resize', syncAfterPaint)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', syncAfterPaint)
    }
  }, [slide, enabled, viewportRef, slideRefs])
}

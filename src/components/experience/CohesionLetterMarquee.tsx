import { motion, useScroll, useTransform } from 'framer-motion'
import { useCallback, useRef } from 'react'
import { cohesionContent } from '@/content/cohesionContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Cohesion home — infinite moving letter rows. */
export function CohesionLetterMarquee({
  words = cohesionContent.hero.marquee,
  rows = 2,
  wordJoiner = ' · ',
}: {
  words?: readonly string[]
  rows?: 1 | 2
  /** Separator between words. Use ' ' to keep the words as one phrase between dots. */
  wordJoiner?: string
}) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const enableParallax = rows === 2
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  // Single-row marquees stay vertically fixed so overflow:hidden never shows a half-cut line.
  const parallax = useTransform(scrollYProgress, [0, 1], [0, enableParallax ? -120 : 0])
  const phrase = words.join(wordJoiner)
  const ROW = [phrase, phrase, phrase, phrase].join(' · ')

  // Section stylesheets set `animation: … !important`, so only an important inline
  // declaration can hold the rows still while the cursor is over them.
  const setPaused = useCallback((paused: boolean) => {
    const root = ref.current
    if (!root) return
    root.querySelectorAll<HTMLElement>('.cohesion-marquee__row').forEach((row) => {
      if (paused) row.style.setProperty('animation-play-state', 'paused', 'important')
      else row.style.removeProperty('animation-play-state')
    })
  }, [])

  if (reduced) {
    return (
      <div className="cohesion-marquee cohesion-marquee--static" aria-hidden>
        <span>{words.join(' ')}</span>
      </div>
    )
  }

  return (
    <motion.div
      ref={ref}
      className="cohesion-marquee"
      aria-hidden
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        // Only the banded single-row headers accept the cursor; the two-row hero
        // marquee stays a non-interactive background layer.
        pointerEvents: enableParallax ? undefined : 'auto',
        ...(enableParallax ? { y: parallax } : {}),
      }}
    >
      <div className="cohesion-marquee__row cohesion-marquee__row--a">
        <span>{ROW}</span>
        <span>{ROW}</span>
      </div>
      {rows === 2 ? (
        <div className="cohesion-marquee__row cohesion-marquee__row--b">
          <span>{ROW}</span>
          <span>{ROW}</span>
        </div>
      ) : null}
    </motion.div>
  )
}

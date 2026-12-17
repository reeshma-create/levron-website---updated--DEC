import { useScroll, type MotionValue } from 'framer-motion'
import type { RefObject } from 'react'

/**
 * Why India — scroll progress while a pin block travels through the viewport.
 * 0 at pin start, 1 at pin end (LaunchNow-style sticky stack drive).
 */
export function useWhyIndiaStackScroll(
  pinRef: RefObject<HTMLElement | null>,
): MotionValue<number> {
  const { scrollYProgress } = useScroll({
    target: pinRef,
    /* Begin choreography as pin approaches sticky top; finish at pin end */
    offset: ['start 0.92', 'end end'],
  })
  return scrollYProgress
}

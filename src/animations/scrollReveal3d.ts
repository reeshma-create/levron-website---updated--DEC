import type { Transition, Variant } from 'framer-motion'
import { luxEase } from '@/animations/MotionCard'

export const luxScrollViewport = {
  once: true,
  amount: 0.2,
  margin: '0px 0px -6% 0px',
} as const

export const scrollReveal3dStyle = {
  transformPerspective: 1000,
} as const

export type ScrollRevealSide = 'left' | 'right' | 'bottom' | 'center'

const popTransition = (delay = 0): Transition => ({
  duration: 0.32,
  delay,
  ease: luxEase,
})

/** Light card entrance when scrolling into view. No blur. */
export function luxCardReveal3D(
  reduced: boolean,
  index = 0,
  side: ScrollRevealSide = 'bottom',
) {
  if (reduced) {
    return {
      initial: false as const,
      style: scrollReveal3dStyle,
    }
  }

  const x = side === 'left' ? -24 : side === 'right' ? 24 : 0

  return {
    initial: {
      opacity: 0,
      y: 18,
      x,
    },
    whileInView: {
      opacity: 1,
      y: 0,
      x: 0,
    },
    viewport: luxScrollViewport,
    transition: popTransition(index * 0.04),
    style: scrollReveal3dStyle,
  }
}

/** Headline / paragraph fade on scroll. No blur. */
export function luxTextRevealPop(reduced: boolean, delay = 0) {
  if (reduced) return { initial: false as const }

  return {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: luxScrollViewport,
    transition: popTransition(delay),
  }
}

export const luxStaggerItem3D: { hidden: Variant; show: Variant } = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: luxEase },
  },
}

/** Tab panel swap. */
export function luxPanelSwap3D(reduced: boolean) {
  if (reduced) return { initial: false as const }
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: 0.2, ease: luxEase },
    style: scrollReveal3dStyle,
  }
}

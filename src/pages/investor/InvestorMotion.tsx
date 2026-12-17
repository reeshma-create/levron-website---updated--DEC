import type { Variants } from 'framer-motion'

export const easeLux = [0.22, 1, 0.36, 1] as const

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 18, pointerEvents: 'auto' },
  animate: { opacity: 1, y: 0, pointerEvents: 'auto' },
  exit: { opacity: 0, y: -12, pointerEvents: 'none' },
}

export const pageTransition = { duration: 0.55, ease: easeLux }

export const staggerContainer: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
}

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeLux } },
}

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.65, ease: easeLux } },
}

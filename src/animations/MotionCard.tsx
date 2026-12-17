import { type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { FloatLayer } from '@/animations/FloatLayer'
import { cardDepth } from '@/hooks/useFloat'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export const luxEase = [0.22, 1, 0.36, 1] as const

/** Shared fade-up for scroll reveals — transform/opacity only. */
export function luxFadeUp(reduced: boolean, delay = 0) {
  return reduced
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.14, margin: '0px 0px -5% 0px' },
        transition: { duration: 0.35, delay, ease: luxEase },
      }
}

export function luxHoverLift(reduced: boolean) {
  return reduced
    ? undefined
    : {
        y: -7,
        scale: 1.014,
        transition: { duration: 0.48, ease: luxEase },
      }
}

export function luxTapPress(reduced: boolean) {
  return reduced
    ? undefined
    : { scale: 0.985, y: -2, transition: { duration: 0.14, ease: luxEase } }
}

/** Parent: stagger children when the group enters the viewport. */
export function luxStaggerContainer(reduced: boolean, delayChildren = 0.05) {
  return reduced
    ? { initial: false as const, animate: 'show' as const }
    : {
        initial: 'hidden' as const,
        whileInView: 'show' as const,
        viewport: { once: true, amount: 0.2, margin: '0px 0px -6% 0px' },
        variants: {
          hidden: {},
          show: {
            transition: {
              staggerChildren: 0.065,
              delayChildren,
            },
          },
        },
      }
}

/** Child item paired with luxStaggerContainer. */
export const luxStaggerItem = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: luxEase },
  },
} as const

export function luxStaggerItemMotion(reduced: boolean) {
  return reduced
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : { variants: luxStaggerItem }
}

type MotionCardProps = {
  children: ReactNode
  className?: string
  id?: string
  /** Stagger index within a grid (0-based). */
  index?: number
  /**
   * Scroll-linked depth in px. Defaults to a light staggered depth.
   * Pass 0 to disable.
   */
  depth?: number
} & Omit<HTMLMotionProps<'article'>, 'children' | 'id' | 'className'>

/**
 * Premium card: staggered fade-up on scroll + elegant hover/press.
 * Optional scroll depth sits on an outer layer so hover lift stays smooth.
 */
export function MotionCard({
  children,
  className,
  id,
  index = 0,
  depth,
  style,
  ...rest
}: MotionCardProps) {
  const reduced = useReducedMotion()
  const parallax = depth ?? cardDepth(index)
  const card = (
    <motion.article
      id={id}
      className={className}
      {...luxFadeUp(reduced, index * 0.05)}
      whileHover={luxHoverLift(reduced)}
      whileTap={luxTapPress(reduced)}
      style={{ height: '100%', ...style }}
      {...rest}
    >
      {children}
    </motion.article>
  )

  if (reduced || !parallax) return card

  return (
    <FloatLayer
      floatY={0}
      floatX={0}
      parallax={parallax}
      style={{ height: '100%' }}
    >
      {card}
    </FloatLayer>
  )
}

type MotionLiProps = {
  children: ReactNode
  className?: string
  index?: number
} & Omit<HTMLMotionProps<'li'>, 'children' | 'className'>

/** Same motion language for list-item cards (e.g. philosophy grid). */
export function MotionCardItem({
  children,
  className,
  index = 0,
  style,
  ...rest
}: MotionLiProps) {
  const reduced = useReducedMotion()
  return (
    <motion.li
      className={className}
      {...luxFadeUp(reduced, index * 0.05)}
      whileHover={luxHoverLift(reduced)}
      whileTap={luxTapPress(reduced)}
      style={style}
      {...rest}
    >
      {children}
    </motion.li>
  )
}

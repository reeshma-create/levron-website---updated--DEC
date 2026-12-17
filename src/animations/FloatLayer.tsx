import { type CSSProperties, type ReactNode, useRef } from 'react'
import {
  motion,
  useInView,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'framer-motion'
import { useFloatIdle, useScrollLinkedProgress } from '@/hooks/useFloat'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type FloatLayerProps = {
  children?: ReactNode
  className?: string
  style?: CSSProperties
  /** Idle vertical drift (px). 0 disables. */
  floatY?: number
  /** Idle horizontal drift (px). */
  floatX?: number
  duration?: number
  delay?: number
  /** Scroll-linked depth (px peak). 0 disables. Aim 12–28 for visible drift. */
  parallax?: number
} & Omit<
  HTMLMotionProps<'div'>,
  'children' | 'className' | 'style' | 'animate' | 'transition'
>

/**
 * Lightweight float + optional scroll parallax.
 * Parallax listens to window + Lenis scroll (not only Framer useScroll).
 */
export function FloatLayer({
  children,
  className,
  style,
  floatY = 8,
  floatX = 2,
  duration = 5.8,
  delay = 0,
  parallax = 0,
  ...rest
}: FloatLayerProps) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '35% 0px', amount: 0 })
  const scrollProgress = useScrollLinkedProgress(ref, !reduced && parallax > 0)
  const rawY = useTransform(
    scrollProgress,
    [0, 1],
    reduced || !parallax ? [0, 0] : [parallax, -parallax],
  )
  const parallaxY = useSpring(rawY, {
    stiffness: 120,
    damping: 26,
    mass: 0.28,
  })
  const idle = useFloatIdle({
    y: floatY,
    x: floatX,
    duration,
    delay,
    active: inView && !reduced,
  })

  if (reduced) {
    return (
      <div
        ref={ref}
        className={className}
        style={style}
        aria-hidden={rest['aria-hidden']}
        id={rest.id}
      >
        {children}
      </div>
    )
  }

  const hasFloat = floatY > 0 || floatX > 0
  const hasParallax = parallax > 0

  if (hasParallax && hasFloat) {
    return (
      <motion.div
        ref={ref}
        className={className}
        style={{ ...style, y: parallaxY }}
        {...rest}
      >
        <motion.div animate={idle.animate} transition={idle.transition}>
          {children}
        </motion.div>
      </motion.div>
    )
  }

  if (hasParallax) {
    return (
      <motion.div
        ref={ref}
        className={className}
        style={{ ...style, y: parallaxY }}
        {...rest}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      animate={hasFloat ? idle.animate : undefined}
      transition={hasFloat ? idle.transition : undefined}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/** Section top gradient seam with gentle scroll depth. */
export function ChapterSeam({ parallax = 22 }: { parallax?: number }) {
  return (
    <FloatLayer
      className="cine-chapter__seam"
      floatY={0}
      floatX={0}
      parallax={parallax}
      aria-hidden
    />
  )
}

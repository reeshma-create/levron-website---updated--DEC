import { type ReactNode, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Props = {
  children: ReactNode
  className?: string
}

/** Cohesion section enter — fade + rise as you scroll to next page. */
export function CohesionSectionReveal({ children, className = '' }: Props) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.35'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [64, 0])
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1])
  const scale = useTransform(scrollYProgress, [0, 1], [0.97, 1])

  if (reduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div ref={ref} className={className} style={{ y, opacity, scale }}>
      {children}
    </motion.div>
  )
}

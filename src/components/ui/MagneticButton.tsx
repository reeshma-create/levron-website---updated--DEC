import { useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useMagnetic } from '@/hooks/useMagnetic'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { luxEase } from '@/animations/MotionCard'

/**
 * Premium CTA — subtle magnetic pull on the shell; scale lives on the inner
 * label so transforms never fight each other.
 */
export function MagneticButton({
  className,
  onClick,
  children,
}: {
  className: string
  onClick: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useMagnetic(ref, 11)

  return (
    <button ref={ref} type="button" className={`magnetic-cta ${className}`} onClick={onClick}>
      <motion.span
        className="magnetic-cta__label"
        whileHover={reduced ? undefined : { scale: 1.02 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.22, ease: luxEase }}
      >
        {children}
      </motion.span>
    </button>
  )
}

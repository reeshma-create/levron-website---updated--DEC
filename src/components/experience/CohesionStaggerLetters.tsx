import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Props = {
  text: string
  className?: string
  delay?: number
}

const ease = [0.22, 1, 0.36, 1] as const

/** Cohesion-style per-letter entrance. */
export function CohesionStaggerLetters({ text, className = '', delay = 0 }: Props) {
  const reduced = useReducedMotion()
  const letters = [...text]

  if (reduced) {
    return <span className={className}>{text}</span>
  }

  return (
    <span className={`cohesion-stagger ${className}`.trim()} aria-hidden={false}>
      {letters.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          className="cohesion-stagger__char"
          initial={{ opacity: 0, y: '110%', rotate: 8 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.9 }}
          transition={{
            duration: 0.55,
            delay: delay + i * 0.045,
            ease,
          }}
          style={{ display: char === ' ' ? 'inline' : 'inline-block' }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  )
}

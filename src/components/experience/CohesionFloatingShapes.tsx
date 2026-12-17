import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const SHAPES = [
  { id: 'pyramid', className: 'cohesion-shape cohesion-shape--pyramid cohesion-shape--1' },
  { id: 'sphere', className: 'cohesion-shape cohesion-shape--sphere cohesion-shape--2' },
  { id: 'cylinder', className: 'cohesion-shape cohesion-shape--cylinder cohesion-shape--3' },
  { id: 'star', className: 'cohesion-shape cohesion-shape--star cohesion-shape--4' },
  { id: 'cube-green', className: 'cohesion-shape cohesion-shape--cube cohesion-shape--green cohesion-shape--5' },
  { id: 'cube-yellow', className: 'cohesion-shape cohesion-shape--cube cohesion-shape--yellow cohesion-shape--6' },
] as const

/** Cohesion home — floating 3D candy shapes around the portrait. */
export function CohesionFloatingShapes({ variant = 'default' }: { variant?: 'default' | 'cream-green' }) {
  const reduced = useReducedMotion()
  const rootClass = variant === 'cream-green' ? 'cohesion-shapes cohesion-shapes--cream-green' : 'cohesion-shapes'

  return (
    <div className={rootClass} aria-hidden>
      {SHAPES.map((shape, i) => (
        <motion.div
          key={shape.id}
          className={shape.className}
          animate={
            reduced
              ? undefined
              : {
                  y: [0, i % 2 ? 14 : -12, 0],
                  rotate: [0, i % 2 ? 8 : -6, 0],
                }
          }
          transition={{
            duration: 4.5 + i * 0.35,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.15,
          }}
        >
          <span className="cohesion-shape__body" />
        </motion.div>
      ))}
    </div>
  )
}

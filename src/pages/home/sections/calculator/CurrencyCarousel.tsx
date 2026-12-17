import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Open floating currency stage — Framer currency-carousel motion language
 * with LEVRON cream / emerald / gold notes & coins. No card/container.
 * Decorative only; does not drive calculator math.
 */

type FloatKind = 'note' | 'coin'

type FloatItem = {
  id: string
  kind: FloatKind
  code: string
  mark: string
  x: number
  y: number
  size: number
  rotate: number
  depth: number
  duration: number
  delay: number
  tone: 0 | 1 | 2
}

const FLOAT_ITEMS: FloatItem[] = [
  { id: 'n1', kind: 'note', code: 'USD', mark: '$', x: 14, y: 16, size: 72, rotate: -18, depth: 0.95, duration: 7.2, delay: 0, tone: 0 },
  { id: 'c1', kind: 'coin', code: 'INR', mark: '₹', x: 70, y: 12, size: 48, rotate: 12, depth: 1.1, duration: 5.8, delay: 0.4, tone: 1 },
  { id: 'n2', kind: 'note', code: 'AED', mark: 'د.إ', x: 62, y: 58, size: 78, rotate: 14, depth: 0.8, duration: 8.1, delay: 0.8, tone: 2 },
  { id: 'c2', kind: 'coin', code: 'EUR', mark: '€', x: 18, y: 64, size: 42, rotate: -8, depth: 1.05, duration: 6.4, delay: 0.2, tone: 0 },
  { id: 'n3', kind: 'note', code: 'GBP', mark: '£', x: 6, y: 40, size: 64, rotate: 22, depth: 0.7, duration: 7.6, delay: 1.1, tone: 1 },
  { id: 'c3', kind: 'coin', code: 'USD', mark: '$', x: 78, y: 38, size: 52, rotate: -20, depth: 1.15, duration: 5.4, delay: 0.6, tone: 2 },
  { id: 'n4', kind: 'note', code: 'SGD', mark: 'S$', x: 40, y: 6, size: 58, rotate: -6, depth: 0.65, duration: 8.8, delay: 1.4, tone: 0 },
  { id: 'c4', kind: 'coin', code: 'CHF', mark: 'Fr', x: 48, y: 76, size: 36, rotate: 16, depth: 0.9, duration: 6.9, delay: 0.9, tone: 1 },
  { id: 'c5', kind: 'coin', code: 'AED', mark: 'د', x: 36, y: 44, size: 34, rotate: 8, depth: 1.2, duration: 6.1, delay: 0.3, tone: 1 },
]

const COMPACT_ITEMS = FLOAT_ITEMS.filter((_, i) => i % 2 === 0)

type Props = {
  variant?: 'vertical' | 'horizontal' | 'stage'
  dense?: boolean
  className?: string
}

function Banknote({ item }: { item: FloatItem }) {
  return (
    <span className="currency-carousel__note" data-tone={item.tone} aria-hidden>
      <span className="currency-carousel__note-inner">
        <em>{item.code}</em>
        <strong>{item.mark}</strong>
        <i />
        <i />
      </span>
    </span>
  )
}

function Coin({ item }: { item: FloatItem }) {
  return (
    <span className="currency-carousel__coin" data-tone={item.tone} aria-hidden>
      <span className="currency-carousel__coin-face">
        <strong>{item.mark}</strong>
        <em>{item.code}</em>
      </span>
      <span className="currency-carousel__coin-rim" />
    </span>
  )
}

function FloatingPiece({
  item,
  active,
  reduced,
  parallaxX,
  parallaxY,
}: {
  item: FloatItem
  active: boolean
  reduced: boolean
  parallaxX: ReturnType<typeof useSpring>
  parallaxY: ReturnType<typeof useSpring>
}) {
  const driftX = 10 + item.depth * 8
  const driftY = 12 + item.depth * 10
  const spin = item.kind === 'coin' ? 22 : 10
  const factor = 14 + item.depth * 18
  const px = useTransform(parallaxX, (v) => v * factor)
  const py = useTransform(parallaxY, (v) => v * factor * 0.85)

  return (
    <motion.div
      className={`currency-carousel__float currency-carousel__float--${item.kind}`}
      style={{
        left: `${item.x}%`,
        top: `${item.y}%`,
        width: item.size,
        height: item.kind === 'note' ? item.size * 0.58 : item.size,
        zIndex: Math.round(item.depth * 10),
        x: px,
        y: py,
      }}
      initial={false}
      animate={
        reduced || !active
          ? { rotateX: 14, rotateY: -10, rotateZ: item.rotate, scale: item.depth }
          : {
              rotateX: [12, 26, 10, 12],
              rotateY: [-14, 10, -18, -14],
              rotateZ: [item.rotate, item.rotate + spin, item.rotate - spin * 0.5, item.rotate],
              scale: [item.depth, item.depth * 1.07, item.depth * 0.96, item.depth],
            }
      }
      transition={
        reduced || !active
          ? { duration: 0 }
          : {
              duration: item.duration,
              delay: item.delay,
              ease: 'easeInOut',
              repeat: Infinity,
              repeatType: 'loop',
            }
      }
    >
      <motion.div
        className="currency-carousel__float-drift"
        animate={
          reduced || !active
            ? { x: 0, y: 0 }
            : {
                x: [0, driftX, -driftX * 0.65, 0],
                y: [0, -driftY, driftY * 0.55, 0],
              }
        }
        transition={
          reduced || !active
            ? { duration: 0 }
            : {
                duration: item.duration * 1.15,
                delay: item.delay * 0.5,
                ease: 'easeInOut',
                repeat: Infinity,
                repeatType: 'loop',
              }
        }
      >
        {item.kind === 'note' ? <Banknote item={item} /> : <Coin item={item} />}
      </motion.div>
    </motion.div>
  )
}

/**
 * Ambient open stage — notes & coins float with 3D depth and pointer parallax.
 */
export function CurrencyCarousel({ variant = 'stage', dense = false, className = '' }: Props) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const parallaxX = useSpring(pointerX, { stiffness: 60, damping: 18, mass: 0.4 })
  const parallaxY = useSpring(pointerY, { stiffness: 60, damping: 18, mass: 0.4 })

  const items =
    variant === 'horizontal'
      ? COMPACT_ITEMS
      : dense
        ? FLOAT_ITEMS
        : FLOAT_ITEMS

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    const el = rootRef.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      pointerX.set(Math.max(-1, Math.min(1, nx)))
      pointerY.set(Math.max(-1, Math.min(1, ny)))
    }

    const onLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [pointerX, pointerY, reduced])

  const active = inView && !reduced

  return (
    <div
      ref={rootRef}
      className={`currency-carousel currency-carousel--open currency-carousel--${variant}${dense ? ' currency-carousel--dense' : ''}${reduced ? ' currency-carousel--reduced' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden
    >
      <div className="currency-carousel__atmosphere" />
      <div className="currency-carousel__stage">
        {items.map((item) => (
          <FloatingPiece
            key={item.id}
            item={item}
            active={active}
            reduced={reduced}
            parallaxX={parallaxX}
            parallaxY={parallaxY}
          />
        ))}
      </div>
    </div>
  )
}

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Card = {
  id: string
  index: string
  stat: string
  statLabel: string
  title: string
  body: string
  tone: string
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

/** Cohesion About-style — scroll-driven cards fall and stack. */
export function FallingGrowthCards({ cards }: { cards: readonly Card[] }) {
  const reduced = useReducedMotion()
  const pinRef = useRef<HTMLDivElement>(null)
  const count = cards.length

  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ['start start', 'end end'],
  })

  if (reduced) {
    return (
      <div className="re-fall__stack re-fall__stack--static">
        {cards.map((card) => (
          <article key={card.id} className={`re-fall__card re-fall__card--${card.tone}`}>
            <span className="re-fall__index">[ {card.index} ]</span>
            <div className="re-fall__stat">
              <strong>{card.stat}</strong>
              <span>{card.statLabel}</span>
            </div>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
          </article>
        ))}
      </div>
    )
  }

  return (
    <div
      ref={pinRef}
      className="re-fall__pin"
      style={{ height: `${count * 55 + 40}vh` }}
    >
      <div className="re-fall__sticky">
        <div className="re-fall__stack">
          {cards.map((card, i) => (
            <FallingCard
              key={card.id}
              card={card}
              index={i}
              total={count}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function FallingCard({
  card,
  index,
  total,
  progress,
}: {
  card: Card
  index: number
  total: number
  progress: ReturnType<typeof useScroll>['scrollYProgress']
}) {
  const segment = 1 / total
  const start = index * segment
  const end = start + segment * 0.92

  const local = useTransform(progress, (p) => clamp((p - start) / Math.max(0.001, end - start), 0, 1))

  const y = useTransform(local, [0, 1], [-520, index * 14])
  const rotate = useTransform(local, [0, 0.55, 1], [-14, 4, index * 1.8 - 2])
  const scale = useTransform(local, [0, 0.4, 1], [0.88, 0.96, 1])
  const opacity = useTransform(local, [0, 0.12, 1], [0, 1, 1])
  const blur = useTransform(local, [0, 0.35, 1], [10, 2, 0])
  const filter = useTransform(blur, (b) => `blur(${b}px)`)

  return (
    <motion.article
      className={`re-fall__card re-fall__card--${card.tone}`}
      style={{
        y,
        rotate,
        scale,
        opacity,
        zIndex: index + 1,
        filter,
      }}
    >
      <span className="re-fall__index">[ {card.index} ]</span>
      <div className="re-fall__stat">
        <strong>{card.stat}</strong>
        <span>{card.statLabel}</span>
      </div>
      <h3>{card.title}</h3>
      <p>{card.body}</p>
    </motion.article>
  )
}

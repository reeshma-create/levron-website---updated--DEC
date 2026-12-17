import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.22, 1, 0.36, 1] as const

type BimCardProps = {
  index: string
  title: string
  description: string
  highlight?: string
  children?: ReactNode
  className?: string
  delay?: number
}

/** Bima-style interactive card — numbered, hover lift, arrow reveal. */
export function BimCard({
  index,
  title,
  description,
  highlight,
  children,
  className = '',
  delay = 0,
}: BimCardProps) {
  const reduced = useReducedMotion()

  return (
    <motion.article
      className={`bim-card ${className}`.trim()}
      initial={reduced ? false : { opacity: 0, y: 40 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay, ease }}
      whileHover={
        reduced
          ? undefined
          : {
              y: -8,
              transition: { duration: 0.32, ease },
            }
      }
    >
      <div className="bim-card__top">
        <span className="bim-card__index">[ {index} ]</span>
        <span className="bim-card__arrow" aria-hidden>
          <ArrowUpRight strokeWidth={1.75} />
        </span>
      </div>
      {highlight ? <span className="bim-card__tag">{highlight}</span> : null}
      <h3 className="bim-card__title">{title}</h3>
      <p className="bim-card__body">{description}</p>
      {children}
    </motion.article>
  )
}

type BimSectionHeadProps = {
  tag: string
  title: string
  intro?: string
}

export function BimSectionHead({ tag, title, intro }: BimSectionHeadProps) {
  const reduced = useReducedMotion()

  return (
    <motion.header
      className="bim-head"
      initial={reduced ? false : { opacity: 0, y: 36 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 0.6, ease }}
    >
      <span className="bim-tag">[ {tag} ]</span>
      <h2 className="bim-title">{title}</h2>
      {intro ? <p className="bim-lead">{intro}</p> : null}
    </motion.header>
  )
}

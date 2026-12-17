import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { calculator } from '@/content'
import { CalculatorGuidePet } from '@/pages/home/sections/calculator/CalculatorGuidePet'
import { CurrencyCarousel } from '@/pages/home/sections/calculator/CurrencyCarousel'
import { RoiCalculatorPanel } from '@/pages/home/sections/calculator/RoiCalculatorPanel'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './calculator-lux.css'

const ease = [0.22, 1, 0.36, 1] as const

type ReturnsExplorerContentProps = {
  amountInputId: string
  showGuide?: boolean
  showExploreCta?: boolean
}

/** Shared calculator body used on the page section and in the platform CTA modal. */
export function ReturnsExplorerContent({
  amountInputId,
  showGuide = false,
  showExploreCta = true,
}: ReturnsExplorerContentProps) {
  const reduced = useReducedMotion()
  const [guideOn, setGuideOn] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!showGuide) return
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && entry.intersectionRatio >= 0.35) {
          setGuideOn(true)
        }
      },
      { threshold: [0.2, 0.35, 0.5] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [showGuide])

  const focusCalculator = () => {
    const input = document.getElementById(amountInputId) as HTMLInputElement | null
    input?.focus({ preventScroll: false })
    input?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  }

  return (
    <div ref={rootRef} className="returns-explorer__inner returns-explorer__inner--split">
      <motion.div
        className="returns-explorer__visual"
        initial={reduced ? false : { opacity: 0, x: -24 }}
        whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease }}
      >
        <div className="returns-explorer__visual-copy">
          <span className="eyebrow">{calculator.eyebrow}</span>
          <h2>{calculator.sectionTitle}</h2>
          <p className="section-lead">{calculator.sectionLead}</p>
        </div>
        <CurrencyCarousel variant="stage" className="returns-explorer__currency" />
        {showGuide ? (
          <CalculatorGuidePet visible={guideOn} onOpenCalculator={focusCalculator} />
        ) : null}
      </motion.div>

      <motion.div
        className="returns-explorer__module"
        initial={reduced ? false : { opacity: 0, y: 28 }}
        whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease, delay: reduced ? 0 : 0.08 }}
      >
        <RoiCalculatorPanel amountInputId={amountInputId} showExploreCta={showExploreCta} />
      </motion.div>
    </div>
  )
}

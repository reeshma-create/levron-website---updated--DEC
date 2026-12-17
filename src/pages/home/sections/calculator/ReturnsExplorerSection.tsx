import { useEffect, useRef, useState } from 'react'
import { calculator } from '@/content'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { ReturnsExplorerContent } from '@/pages/home/sections/calculator/ReturnsExplorerContent'

const AMOUNT_INPUT_ID = 'roi-calc-amount'

/** Illustrative 12% growth — open currency stage + Prypco-style ROI panel. */
export function ReturnsExplorerSection() {
  const [guideOn, setGuideOn] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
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
  }, [])

  return (
    <section
      ref={sectionRef}
      id={calculator.id}
      className={`section returns-explorer returns-explorer--lux shinta-calc${guideOn ? ' is-guided' : ''}`}
    >
      <ReturnsExplorerContent amountInputId={AMOUNT_INPUT_ID} showGuide />
      <div className="section__inner">
        <SectionEnquiryCta preset={enquiryCtas.calculator} />
      </div>
    </section>
  )
}

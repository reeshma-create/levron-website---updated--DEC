import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEnquiryModal } from '@/components/enquiry/EnquiryModalContext'
import type { EnquiryPreset } from '@/components/enquiry/EnquiryModal'
import { luxTextRevealPop } from '@/animations/scrollReveal3d'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type SectionEnquiryCtaProps = {
  preset: EnquiryPreset
  className?: string
  kicker?: string
  onAction?: () => void
}

export function SectionEnquiryCta({
  preset,
  className = '',
  kicker = 'Get in touch',
  onAction,
}: SectionEnquiryCtaProps) {
  const reduced = useReducedMotion()
  const { openEnquiry } = useEnquiryModal()

  return (
    <motion.aside
      className={`section-enquiry-cta scroll-reveal-3d-card${className ? ` ${className}` : ''}`}
      aria-label={onAction ? preset.label : `${preset.label} enquiry`}
      {...luxTextRevealPop(reduced)}
    >
      <div className="section-enquiry-cta__copy">
        <span>{kicker}</span>
        <p>{preset.supportingText}</p>
      </div>
      <button type="button" onClick={onAction ?? (() => openEnquiry(preset))}>
        {preset.label}
        <ArrowUpRight size={18} strokeWidth={1.9} aria-hidden />
      </button>
    </motion.aside>
  )
}

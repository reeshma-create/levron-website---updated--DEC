import { motion } from 'framer-motion'
import { indiaRealEstateGrowth } from '@/content/indiaRealEstateGrowth'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Why Indian Real Estate — content only (tag + title + lead + CTAs).
 * No picture cards. No growth-slide photos. No villa / buildings.
 */
export function IndiaRealEstateGrowthSection() {
  const reduced = useReducedMotion()
  const { dock, subtitle, title, label, tag } = indiaRealEstateGrowth

  return (
    <section id={indiaRealEstateGrowth.id} className="re-content" aria-label={label}>
      <div className="re-content__shell">
        <motion.span
          className="re-content__tag"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.45, ease }}
        >
          {tag}
        </motion.span>

        <motion.h2
          className="re-content__title"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.55, delay: 0.06, ease }}
        >
          {title}
        </motion.h2>

        <motion.p
          className="re-content__lead"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.5, delay: 0.12, ease }}
        >
          {subtitle}
        </motion.p>

        <motion.div
          className="re-content__cta-row"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.45, delay: 0.2, ease }}
        >
          <button
            type="button"
            className="re-content__cta re-content__cta--primary refero-btn refero-btn--filled"
            onClick={() => scrollToSection(dock.ctaTarget)}
          >
            {dock.cta}
            <span aria-hidden>→</span>
          </button>
          <button
            type="button"
            className="re-content__cta re-content__cta--ghost refero-btn refero-btn--ghost"
            onClick={() => scrollToSection('why-assets')}
          >
            Why Real Estate as an Asset
          </button>
        </motion.div>
      </div>
    </section>
  )
}

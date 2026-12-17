import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { about, products } from '@/content'
import { luxTextRevealPop } from '@/animations/scrollReveal3d'
import { WordReveal } from '@/animations/WordReveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'

/** Company overview shown immediately after the home hero. */
export function AboutSection() {
  const reduced = useReducedMotion()

  return (
    <section
      id={about.id}
      className="bp-section bp-about about-section cine-chapter"
      aria-label={about.title}
    >
      <div className="bp-inner">
        <div className="bp-about__grid">
          <div className="bp-about__copy scroll-reveal-3d-stage">
            <WordReveal
              as="h2"
              className="bp-h2 patch-section-title"
              lines={[about.title]}
              mode="word"
            />
            <motion.p className="bp-lead anima fadeUp" {...luxTextRevealPop(reduced, 0.08)}>
              {about.intro}
            </motion.p>
            <motion.p {...luxTextRevealPop(reduced, 0.14)}>{about.body}</motion.p>
          </div>

          <div
            className="bp-about__visual anima fadeUp"
            data-anima-delay="3"
            role="img"
            aria-label="LEVRON leadership in the Dubai office"
          />
        </div>
        <motion.aside
          className="section-enquiry-cta"
          aria-label="Explore products"
          initial={reduced ? false : { opacity: 0, y: 22 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-enquiry-cta__copy">
            <span>Next</span>
            <p>View our current products.</p>
          </div>
          <button type="button" onClick={() => scrollToSection(products.id)}>
            Explore products
            <ArrowUpRight size={18} strokeWidth={1.9} aria-hidden />
          </button>
        </motion.aside>
      </div>
    </section>
  )
}

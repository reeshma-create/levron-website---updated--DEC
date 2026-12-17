import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { premiumJourney } from '@/content/premiumJourney'
import { CohesionFloatingShapes } from '@/components/experience/CohesionFloatingShapes'
import { CohesionLetterMarquee } from '@/components/experience/CohesionLetterMarquee'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'

const { hero, values, valuesTag } = premiumJourney.whyLevron
const ease = [0.22, 1, 0.36, 1] as const

/** Why LEVRON hero — existing content, Refero sunlit greenhouse styling via CSS. */
export function WhyLevronCohesionHero() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [phraseIndex, setPhraseIndex] = useState(0)

  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % hero.rotatingPhrases.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [reduced])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const stageY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const stageOpacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.92, 0.2])

  return (
    <div
      ref={sectionRef}
      className="cohesion-hero cohesion-hero--why-levron refero-hero"
      aria-label={premiumJourney.whyLevron.tag}
    >
      <CohesionLetterMarquee words={hero.marquee} rows={2} />

      <motion.div
        className="refero-pill-card"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.2, ease }}
        aria-hidden
      >
        <span className="refero-pill-card__badge">{values[0].index}</span>
        <span className="refero-pill-card__body">
          <span className="refero-pill-card__eyebrow">{valuesTag}</span>
          <strong>{values[0].title}</strong>
        </span>
      </motion.div>

      {!reduced
        ? values.slice(1).map((value, i) => (
            <motion.div
              key={value.id}
              className={`refero-float-chip refero-float-chip--${i + 1}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.08, ease }}
            >
              <span>[ {value.index} ]</span>
              {value.highlight}
            </motion.div>
          ))
        : null}

      <motion.div
        className="cohesion-hero__stage-wrap cohesion-hero__stage-wrap--why"
        style={reduced ? undefined : { y: stageY, opacity: stageOpacity }}
      >
        <CohesionFloatingShapes variant="cream-green" />

        <div className="cohesion-hero__stage cohesion-hero__stage--why">
          <p className="cohesion-hero__subtitle cohesion-hero__subtitle--why">
            {reduced ? (
              hero.rotatingPhrases[0]
            ) : (
              <span className="cohesion-hero__rotate-slot">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={hero.rotatingPhrases[phraseIndex]}
                    className="cohesion-hero__rotate-word"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4, ease }}
                  >
                    {hero.rotatingPhrases[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            )}
          </p>

          <div className="cohesion-hero__proof cohesion-hero__proof--why refero-forest-stat">
            <div className="cohesion-hero__avatars" aria-hidden>
              {hero.proof.badges.map((badge) => (
                <span key={badge} className="cohesion-hero__avatar">
                  {badge.slice(0, 1)}
                </span>
              ))}
            </div>
            <p>{hero.proof.label}</p>
          </div>

          <div className="refero-cta-row">
            <motion.button
              type="button"
              className="cohesion-hero__cta cohesion-hero__cta--why refero-btn refero-btn--filled"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.45, delay: 0.1, ease }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              onClick={() => scrollToSection(hero.ctaTarget)}
            >
              {hero.cta}
            </motion.button>
            <motion.button
              type="button"
              className="refero-btn refero-btn--ghost"
              aria-label={hero.cta}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.45, delay: 0.16, ease }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              onClick={() => scrollToSection(hero.ctaTarget)}
            >
              {premiumJourney.whyLevron.flowLabel}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

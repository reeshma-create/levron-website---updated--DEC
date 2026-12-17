import { useRef } from 'react'
import { motion } from 'framer-motion'
import { whyIndianRealEstate } from '@/content/whyIndianRealEstate'
import { WordReveal } from '@/animations/WordReveal'
import { ChapterSeam } from '@/animations/FloatLayer'
import { ExperienceRail } from '@/components/experience/ExperienceRail'
import { ScrollBuildingsScene } from '@/components/experience/ScrollBuildingsScene'
import { luxEase, luxHoverLift, luxTapPress } from '@/animations/MotionCard'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useSectionScrollProgress } from '@/hooks/useSectionScrollProgress'

const ease = luxEase

/** Why Real Estate — scroll-linked skyline + horizontal pillar rail. */
export function WhyIndianRealEstateSection() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const progress = useSectionScrollProgress(sectionRef)

  return (
    <section
      ref={sectionRef}
      id={whyIndianRealEstate.id}
      className="experience-section experience-section--re"
    >
      <ChapterSeam />
      <ScrollBuildingsScene progress={progress} />
      <div className="experience-section__inner">
        <header className="experience-section__head">
          <span className="bp-eyebrow anima fadeUp">{whyIndianRealEstate.label}</span>
          <WordReveal
            as="h2"
            className="experience-section__title"
            lines={['Why real', 'estate?']}
            mode="word"
            accentLastLine
          />
          <p className="experience-section__lead anima fadeUp" data-anima-delay="2">
            {whyIndianRealEstate.intro}
          </p>
        </header>

        <ExperienceRail className="experience-rail--pillars" label="Explore">
          {whyIndianRealEstate.pillars.map((pillar, i) => (
            <motion.article
              key={pillar.id}
              className="experience-pillar-card"
              role="listitem"
              initial={reduced ? false : { opacity: 0, y: 32 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.32 }}
              transition={{ duration: 0.55, delay: i * 0.07, ease }}
              whileHover={luxHoverLift(reduced)}
              whileTap={luxTapPress(reduced)}
            >
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </motion.article>
          ))}
        </ExperienceRail>
      </div>
    </section>
  )
}

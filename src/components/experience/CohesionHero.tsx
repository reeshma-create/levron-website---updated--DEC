import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { cohesionContent } from '@/content/cohesionContent'
import { whyLevron } from '@/content/whyLevron'
import { CohesionFloatingShapes } from '@/components/experience/CohesionFloatingShapes'
import { CohesionLetterMarquee } from '@/components/experience/CohesionLetterMarquee'
import { CohesionStaggerLetters } from '@/components/experience/CohesionStaggerLetters'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'
import { assetUrl } from '@/assets'

const PALM_SRC = assetUrl('/brand/levron-palm-mark.png')
const { hero } = cohesionContent
const ease = [0.22, 1, 0.36, 1] as const

function RotatingPhrases({ phrases }: { phrases: readonly string[] }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [reduced, phrases.length])

  if (reduced) return <span>{phrases[0]}</span>

  return (
    <span className="cohesion-hero__rotate-slot">
      <AnimatePresence mode="wait">
        <motion.span
          key={phrases[index]}
          className="cohesion-hero__rotate-word"
          initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -22, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease }}
        >
          {phrases[index].split('').map((char, i) => (
            <motion.span
              key={`${char}-${i}`}
              className="cohesion-hero__rotate-char"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: i * 0.018, ease }}
              style={{ display: 'inline-block' }}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Cohesion home hero — moving letters, palm, scroll parallax exit. */
export function CohesionHero() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const stageY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const stageScale = useTransform(scrollYProgress, [0, 0.75, 1], [1, 0.96, 0.88])
  const stageOpacity = useTransform(scrollYProgress, [0, 0.55, 1], [1, 0.85, 0])
  const shapesY = useTransform(scrollYProgress, [0, 1], [0, -200])

  return (
    <div ref={sectionRef} className="cohesion-hero" aria-labelledby="cohesion-hero-title">
      <CohesionLetterMarquee />

      <motion.div
        className="cohesion-hero__stage-wrap"
        style={reduced ? undefined : { y: stageY, scale: stageScale, opacity: stageOpacity }}
      >
        <div className="cohesion-hero__stage">
          <motion.div style={reduced ? undefined : { y: shapesY }}>
            <CohesionFloatingShapes />
          </motion.div>

          <header className="cohesion-hero__head">
            <h1 id="cohesion-hero-title" className="cohesion-hero__title">
              <span className="cohesion-hero__greeting">
                <CohesionStaggerLetters text={hero.greeting} delay={0.05} />
              </span>
              <span className="cohesion-hero__name">
                <CohesionStaggerLetters text={hero.name} delay={0.18} />
              </span>
            </h1>
            <p className="cohesion-hero__subtitle">
              <RotatingPhrases phrases={hero.rotatingPhrases} />
            </p>
          </header>

          <motion.div
            className="cohesion-hero__portrait"
            initial={reduced ? false : { opacity: 0, y: 40, scale: 0.9 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, ease }}
          >
            <div className="cohesion-hero__portrait-tile">
              <img
                className="cohesion-hero__palm"
                src={PALM_SRC}
                alt=""
                width={280}
                height={280}
                draggable={false}
              />
            </div>

            <div className="cohesion-hero__proof">
              <div className="cohesion-hero__avatars" aria-hidden>
                {hero.proof.badges.map((badge) => (
                  <span key={badge} className="cohesion-hero__avatar">
                    {badge.slice(0, 1)}
                  </span>
                ))}
              </div>
              <p>{hero.proof.label}</p>
            </div>
          </motion.div>

          <motion.button
            type="button"
            className="cohesion-hero__cta"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, delay: 0.15, ease }}
            whileHover={reduced ? undefined : { scale: 1.04, y: -3 }}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            onClick={() => scrollToSection(whyLevron.id)}
          >
            {hero.cta.label}
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

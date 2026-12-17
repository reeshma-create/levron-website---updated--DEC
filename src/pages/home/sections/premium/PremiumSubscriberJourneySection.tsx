import { useRef } from 'react'
import { motion } from 'framer-motion'
import { premiumJourney } from '@/content/premiumJourney'
import { BimSectionHead } from '@/components/premium/BimCard'
import { usePremiumPinScroll } from '@/hooks/usePremiumPinScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'

const ease = [0.22, 1, 0.36, 1] as const
const { subscriberJourney } = premiumJourney
const STEPS = subscriberJourney.steps

/** Subscriber Journey — Bima horizontal timeline cards. */
export function PremiumSubscriberJourneySection() {
  const reduced = useReducedMotion()
  const pinRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const { active, progress, slideProgress } = usePremiumPinScroll(
    pinRef,
    stickyRef,
    trackRef,
    STEPS.length,
    'is-bim-timeline-active',
  )

  return (
    <section id={subscriberJourney.id} className="bim-section bim-journey" aria-label={subscriberJourney.tag}>
      <div className="bim-journey__pin" ref={pinRef}>
        <div className="bim-journey__sticky" ref={stickyRef}>
          <BimSectionHead
            tag={subscriberJourney.tag}
            title={subscriberJourney.title}
            intro={subscriberJourney.intro}
          />

          <div className="bim-journey__stage">
            <div className="bim-journey__viewport">
              <div className="bim-journey__track" ref={trackRef}>
                {STEPS.map((step, i) => {
                  const isActive = i === active
                  const isDone = i < active
                  return (
                    <motion.article
                      key={step.id}
                      className={`bim-step-card${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                      initial={false}
                      animate={
                        reduced
                          ? { opacity: 1, y: 0, scale: 1 }
                          : {
                              opacity: isActive ? 1 : isDone ? 0.75 : 0.42,
                              y: isActive ? -12 : 0,
                              scale: isActive ? 1.03 : 1,
                            }
                      }
                      transition={{ duration: 0.48, ease }}
                    >
                      <span className="bim-card__index">[ {step.index} ]</span>
                      <h3>{step.title}</h3>
                      <p>{step.note}</p>
                      <span
                        className="bim-step-card__progress"
                        style={{ transform: `scaleX(${isDone ? 1 : isActive ? slideProgress : 0})` }}
                        aria-hidden
                      />
                    </motion.article>
                  )
                })}
              </div>
            </div>

            <div className="bim-rail bim-rail--gold" aria-hidden>
              <span style={{ width: `${Math.min(100, progress * 100)}%` }} />
            </div>
          </div>

          <motion.button
            type="button"
            className="bim-cta"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, ease }}
            whileHover={reduced ? undefined : { scale: 1.03, y: -2 }}
            onClick={() => scrollToSection('contact')}
          >
            {subscriberJourney.cta}
          </motion.button>
        </div>
      </div>
    </section>
  )
}

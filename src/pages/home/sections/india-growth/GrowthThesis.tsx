import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  Crown,
  KeyRound,
  Landmark,
  Layers,
  LineChart,
  MapPin,
  Rocket,
  Scale,
  ScrollText,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { indiaGrowth } from '@/content'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useHorizontalChapterScroll } from '@/hooks/useHorizontalChapterScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'
import {
  luxEase,
  luxHoverLift,
  luxTapPress,
} from '@/animations/MotionCard'
import { FloatLayer } from '@/animations/FloatLayer'
import { ThesisFloatingBuildings } from '@/pages/home/sections/india-growth/ThesisFloatingBuildings'

const INSIGHTS = indiaGrowth.insights

const ICONS: Record<string, LucideIcon> = {
  rocket: Rocket,
  trending: TrendingUp,
  building: Building2,
  users: Users,
  horizon: LineChart,
  appreciation: ChartNoAxesCombined,
  rent: CircleDollarSign,
  shield: Shield,
  key: KeyRound,
  diversify: Layers,
  deed: ScrollText,
  income: Landmark,
  calm: Scale,
  wealth: Sparkles,
  legacy: Crown,
  city: MapPin,
}

const ease = luxEase
const chapterViewport = { once: true, amount: 0.22, margin: '0px 0px -6% 0px' } as const

function ThesisIcon({ name, delay = 0, depth = 0 }: { name: string; delay?: number; depth?: number }) {
  const Icon = ICONS[name] ?? Sparkles
  return (
    <FloatLayer
      className="growth-thesis__icon"
      floatY={6}
      floatX={1.5}
      delay={delay}
      duration={5.4}
      parallax={14 + (depth % 3) * 4}
      aria-hidden
    >
      <Icon size={18} strokeWidth={1.6} />
    </FloatLayer>
  )
}

/** One thesis chapter — fades up on enter; on desktop sits in the horizontal track. */
function ThesisChapter({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <motion.section
      id={id}
      className="growth-thesis__chapter"
      aria-labelledby={`${id}-title`}
      initial={reduced ? false : { opacity: 0, y: 52 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={chapterViewport}
      transition={{ duration: 0.7, ease }}
    >
      <header className="growth-thesis__head">
        <span className="growth-thesis__eyebrow">{eyebrow}</span>
        <h3 id={`${id}-title`} className="growth-thesis__heading">
          {title}
        </h3>
      </header>
      {children}
    </motion.section>
  )
}

function CardGrid({
  children,
  className,
}: {
  children: ReactNode
  className: string
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      role="list"
      initial={reduced ? false : 'hidden'}
      whileInView={reduced ? undefined : 'show'}
      viewport={chapterViewport}
      variants={
        reduced
          ? undefined
          : {
              hidden: {},
              show: {
                transition: { staggerChildren: 0.07, delayChildren: 0.06 },
              },
            }
      }
    >
      {children}
    </motion.div>
  )
}

const cardVariants = {
  hidden: { opacity: 0, y: 36, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease },
  },
} as const

function cardMotion(reduced: boolean) {
  return reduced
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : { variants: cardVariants }
}

function ThesisCardShell({
  children,
  index,
  reduced,
}: {
  children: ReactNode
  index: number
  reduced: boolean
}) {
  if (reduced) return <>{children}</>
  return (
    <FloatLayer
      floatY={0}
      floatX={0}
      parallax={12 + (index % 3) * 6}
      style={{ height: '100%', minHeight: 0 }}
    >
      {children}
    </FloatLayer>
  )
}

export function GrowthThesis() {
  const reduced = useReducedMotion()
  const pinRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useHorizontalChapterScroll(pinRef, stickyRef, trackRef)

  const [activeMarket, setActiveMarket] = useState<string>(
    INSIGHTS.markets.cards.find((c) => c.featured)?.market ??
      INSIGHTS.markets.cards[0]?.market ??
      'India',
  )
  const [activeCity, setActiveCity] = useState<string>(
    INSIGHTS.whyCities.cards[0]?.city ?? 'Bangalore',
  )
  const [activeAsset, setActiveAsset] = useState<string | null>(
    INSIGHTS.whyAsset.cards[0]?.label ?? null,
  )

  return (
    <div className="growth-thesis" id="growth-insights">
      <div className="growth-thesis__pin" ref={pinRef}>
        <div className="growth-thesis__sticky" ref={stickyRef}>
          <ThesisFloatingBuildings />
          <div className="growth-thesis__inner">
            <motion.div
              className="growth-thesis__intro"
              initial={reduced ? false : { opacity: 0, y: 36 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={chapterViewport}
              transition={{ duration: 0.6, ease }}
            >
              <span className="growth-thesis__eyebrow">{INSIGHTS.eyebrow}</span>
              <h2 className="growth-thesis__title">{INSIGHTS.title}</h2>
              <p className="growth-thesis__lead">{INSIGHTS.intro}</p>
            </motion.div>

            <div className="growth-thesis__viewport">
              <div className="growth-thesis__track" ref={trackRef}>
                <ThesisChapter
                  id={INSIGHTS.whyIndia.id}
                  eyebrow={INSIGHTS.whyIndia.eyebrow}
                  title={INSIGHTS.whyIndia.title}
                >
                  <CardGrid className="growth-thesis__grid growth-thesis__grid--four">
                    {INSIGHTS.whyIndia.cards.map((card, i) => (
                      <ThesisCardShell key={card.label} index={i} reduced={reduced}>
                        <motion.article
                          className="growth-thesis__card"
                          role="listitem"
                          tabIndex={0}
                          {...cardMotion(reduced)}
                          whileHover={luxHoverLift(reduced)}
                          whileTap={luxTapPress(reduced)}
                        >
                          <ThesisIcon name={card.icon} delay={i * 0.28} depth={i} />
                          <p>{card.label}</p>
                        </motion.article>
                      </ThesisCardShell>
                    ))}
                  </CardGrid>
                </ThesisChapter>

                <ThesisChapter
                  id={INSIGHTS.markets.id}
                  eyebrow={INSIGHTS.markets.eyebrow}
                  title={INSIGHTS.markets.title}
                >
                  <CardGrid className="growth-thesis__markets">
                    {INSIGHTS.markets.cards.map((card, i) => {
                      const active = activeMarket === card.market
                      return (
                        <ThesisCardShell key={card.market} index={i} reduced={reduced}>
                          <motion.button
                            type="button"
                            role="listitem"
                            className={`growth-thesis__market${card.featured ? ' is-featured' : ''}${active ? ' is-active' : ''}`}
                            aria-pressed={active}
                            onClick={() => setActiveMarket(card.market)}
                            onFocus={() => setActiveMarket(card.market)}
                            {...cardMotion(reduced)}
                            whileHover={luxHoverLift(reduced)}
                            whileTap={luxTapPress(reduced)}
                          >
                            <div className="growth-thesis__market-top">
                              <strong>{card.market}</strong>
                              <span className="growth-thesis__signal">{card.signal}</span>
                            </div>
                            <p>{card.focus}</p>
                            <div
                              className="growth-thesis__meter"
                              aria-hidden
                              style={{ '--meter': `${card.potential}%` } as CSSProperties}
                            >
                              <motion.span
                                className="growth-thesis__meter-fill"
                                initial={reduced ? false : { scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true, amount: 0.5 }}
                                transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease }}
                              />
                            </div>
                          </motion.button>
                        </ThesisCardShell>
                      )
                    })}
                  </CardGrid>
                </ThesisChapter>

                <ThesisChapter
                  id={INSIGHTS.whyIndianRe.id}
                  eyebrow={INSIGHTS.whyIndianRe.eyebrow}
                  title={INSIGHTS.whyIndianRe.title}
                >
                  <CardGrid className="growth-thesis__grid growth-thesis__grid--four">
                    {INSIGHTS.whyIndianRe.cards.map((card, i) => (
                      <ThesisCardShell key={card.label} index={i} reduced={reduced}>
                        <motion.article
                          className="growth-thesis__card growth-thesis__card--icon"
                          role="listitem"
                          tabIndex={0}
                          {...cardMotion(reduced)}
                          whileHover={luxHoverLift(reduced)}
                          whileTap={luxTapPress(reduced)}
                        >
                          <ThesisIcon name={card.icon} delay={i * 0.28} depth={i} />
                          <p>{card.label}</p>
                        </motion.article>
                      </ThesisCardShell>
                    ))}
                  </CardGrid>
                </ThesisChapter>

                <ThesisChapter
                  id={INSIGHTS.whyCities.id}
                  eyebrow={INSIGHTS.whyCities.eyebrow}
                  title={INSIGHTS.whyCities.title}
                >
                  <CardGrid className="growth-thesis__markets growth-thesis__markets--cities">
                    {INSIGHTS.whyCities.cards.map((card, i) => {
                      const active = activeCity === card.city
                      return (
                        <ThesisCardShell key={card.id} index={i} reduced={reduced}>
                          <motion.button
                            type="button"
                            role="listitem"
                            className={`growth-thesis__market${active ? ' is-active is-featured' : ''}`}
                            aria-pressed={active}
                            onClick={() => setActiveCity(card.city)}
                            onFocus={() => setActiveCity(card.city)}
                            {...cardMotion(reduced)}
                            whileHover={luxHoverLift(reduced)}
                            whileTap={luxTapPress(reduced)}
                          >
                            <div className="growth-thesis__market-top">
                              <strong>{card.city}</strong>
                              <span className="growth-thesis__signal">{card.signal}</span>
                            </div>
                            <p>{card.focus}</p>
                            <div
                              className="growth-thesis__meter"
                              aria-hidden
                              style={{ '--meter': `${card.potential}%` } as CSSProperties}
                            >
                              <motion.span
                                className="growth-thesis__meter-fill"
                                initial={reduced ? false : { scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true, amount: 0.5 }}
                                transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease }}
                              />
                            </div>
                          </motion.button>
                        </ThesisCardShell>
                      )
                    })}
                  </CardGrid>
                </ThesisChapter>

                <ThesisChapter
                  id={INSIGHTS.whyAsset.id}
                  eyebrow={INSIGHTS.whyAsset.eyebrow}
                  title={INSIGHTS.whyAsset.title}
                >
                  <CardGrid className="growth-thesis__grid growth-thesis__grid--four">
                    {INSIGHTS.whyAsset.cards.map((card, i) => {
                      const active = activeAsset === card.label
                      return (
                        <ThesisCardShell key={card.label} index={i} reduced={reduced}>
                          <motion.button
                            type="button"
                            role="listitem"
                            className={`growth-thesis__card growth-thesis__card--feature${active ? ' is-active' : ''}`}
                            aria-pressed={active}
                            onClick={() => setActiveAsset(card.label)}
                            onFocus={() => setActiveAsset(card.label)}
                            {...cardMotion(reduced)}
                            whileHover={luxHoverLift(reduced)}
                            whileTap={luxTapPress(reduced)}
                          >
                            <ThesisIcon name={card.icon} delay={i * 0.28} depth={i} />
                            <p>{card.label}</p>
                          </motion.button>
                        </ThesisCardShell>
                      )
                    })}
                  </CardGrid>
                </ThesisChapter>

                <motion.aside
                  className="growth-thesis__bridge growth-thesis__chapter growth-thesis__chapter--bridge"
                  initial={reduced ? false : { opacity: 0, y: 40, scale: 0.98 }}
                  whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
                  viewport={chapterViewport}
                  transition={{ duration: 0.65, ease }}
                  whileHover={reduced ? undefined : { scale: 1.008 }}
                >
                  <div>
                    <span className="growth-thesis__eyebrow">
                      {INSIGHTS.calculatorBridge.eyebrow}
                    </span>
                    <h3 className="growth-thesis__heading">{INSIGHTS.calculatorBridge.title}</h3>
                    <p>{INSIGHTS.calculatorBridge.body}</p>
                  </div>
                  <MagneticButton
                    className="growth-thesis__cta"
                    onClick={() => {
                      const id = INSIGHTS.calculatorBridge.href.replace(/^#/, '')
                      scrollToSection(id)
                    }}
                  >
                    {INSIGHTS.calculatorBridge.cta}
                    <span aria-hidden>→</span>
                  </MagneticButton>
                </motion.aside>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

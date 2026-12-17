import { useState, type CSSProperties, type ReactNode } from 'react'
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
import { indiaRealEstateGrowth } from '@/content/indiaRealEstateGrowth'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { scrollToSection } from '@/navigation/navigate'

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

function InsightIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? Sparkles
  return (
    <span className="growth-act__insight-icon" aria-hidden>
      <Icon size={18} strokeWidth={1.6} />
    </span>
  )
}

function InsightShell({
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
  return (
    <article className="growth-act__panel growth-act__panel--insight" id={id} aria-labelledby={`${id}-title`}>
      <header className="growth-act__insight-head">
        <span className="growth-act__insight-eyebrow">{eyebrow}</span>
        <h3 id={`${id}-title`} className="growth-act__insight-title">
          {title}
        </h3>
      </header>
      {children}
    </article>
  )
}

export function WhyIndiaPanel() {
  const { whyIndia } = INSIGHTS
  return (
    <InsightShell id={whyIndia.id} eyebrow={whyIndia.eyebrow} title={whyIndia.title}>
      <div className="growth-act__insight-grid">
        {whyIndia.cards.map((card) => (
          <div key={card.label} className="growth-act__insight-card">
            <InsightIcon name={card.icon} />
            <p>{card.label}</p>
          </div>
        ))}
      </div>
    </InsightShell>
  )
}

export function WhyRealEstatePanel() {
  const { whyIndianRe } = INSIGHTS
  return (
    <InsightShell id={whyIndianRe.id} eyebrow={whyIndianRe.eyebrow} title={whyIndianRe.title}>
      <div className="growth-act__insight-grid">
        {whyIndianRe.cards.map((card) => (
          <div key={card.label} className="growth-act__insight-card">
            <InsightIcon name={card.icon} />
            <p>{card.label}</p>
          </div>
        ))}
      </div>
    </InsightShell>
  )
}

export function RealEstateSignalsPanel() {
  return (
    <InsightShell
      id={indiaRealEstateGrowth.id}
      eyebrow={indiaRealEstateGrowth.tag}
      title={indiaRealEstateGrowth.title}
    >
      <p className="growth-act__insight-lead">{indiaRealEstateGrowth.intro}</p>
      <div className="growth-act__re-signals">
        {indiaRealEstateGrowth.cards.map((card) => (
          <div key={card.id} className={`growth-act__re-signal growth-act__re-signal--${card.tone}`}>
            <strong>{card.stat}</strong>
            <span>{card.statLabel}</span>
            <h4>{card.title}</h4>
            <p>{card.body}</p>
          </div>
        ))}
      </div>
    </InsightShell>
  )
}

export function MarketsPanel() {
  const [active, setActive] = useState<string>(
    INSIGHTS.markets.cards.find((c) => c.featured)?.market ?? 'India',
  )
  return (
    <InsightShell id={INSIGHTS.markets.id} eyebrow={INSIGHTS.markets.eyebrow} title={INSIGHTS.markets.title}>
      <div className="growth-act__insight-markets">
        {INSIGHTS.markets.cards.map((card) => (
          <button
            key={card.market}
            type="button"
            className={`growth-act__insight-market${card.featured ? ' is-featured' : ''}${active === card.market ? ' is-active' : ''}`}
            aria-pressed={active === card.market}
            onClick={() => setActive(card.market)}
          >
            <div className="growth-act__insight-market-top">
              <strong>{card.market}</strong>
              <span>{card.signal}</span>
            </div>
            <p>{card.focus}</p>
            <div
              className="growth-act__insight-meter"
              style={{ '--meter': `${card.potential}%` } as CSSProperties}
              aria-hidden
            >
              <span className="growth-act__insight-meter-fill" />
            </div>
          </button>
        ))}
      </div>
    </InsightShell>
  )
}

export function WhyCitiesPanel() {
  const [active, setActive] = useState<string>(INSIGHTS.whyCities.cards[0]?.city ?? 'Bangalore')
  return (
    <InsightShell id={INSIGHTS.whyCities.id} eyebrow={INSIGHTS.whyCities.eyebrow} title={INSIGHTS.whyCities.title}>
      <div className="growth-act__insight-markets growth-act__insight-markets--cities">
        {INSIGHTS.whyCities.cards.map((card) => (
          <button
            key={card.id}
            type="button"
            className={`growth-act__insight-market${active === card.city ? ' is-active is-featured' : ''}`}
            aria-pressed={active === card.city}
            onClick={() => setActive(card.city)}
          >
            <div className="growth-act__insight-market-top">
              <strong>{card.city}</strong>
              <span>{card.signal}</span>
            </div>
            <p>{card.focus}</p>
            <div
              className="growth-act__insight-meter"
              style={{ '--meter': `${card.potential}%` } as CSSProperties}
              aria-hidden
            >
              <span className="growth-act__insight-meter-fill" />
            </div>
          </button>
        ))}
      </div>
    </InsightShell>
  )
}

export function WhyAssetPanel() {
  const { whyAsset } = INSIGHTS
  return (
    <InsightShell id={whyAsset.id} eyebrow={whyAsset.eyebrow} title={whyAsset.title}>
      <div className="growth-act__insight-grid">
        {whyAsset.cards.map((card) => (
          <div key={card.label} className="growth-act__insight-card">
            <InsightIcon name={card.icon} />
            <p>{card.label}</p>
          </div>
        ))}
      </div>
    </InsightShell>
  )
}

export function GrowthBridgePanel() {
  const bridge = INSIGHTS.calculatorBridge
  return (
    <aside className="growth-act__panel growth-act__panel--insight growth-act__panel--bridge">
      <div>
        <span className="growth-act__insight-eyebrow">{bridge.eyebrow}</span>
        <h3 className="growth-act__insight-title">{bridge.title}</h3>
        <p className="growth-act__insight-lead">{bridge.body}</p>
      </div>
      <MagneticButton
        className="growth-act__bridge-cta"
        onClick={() => scrollToSection(bridge.href.replace(/^#/, ''))}
      >
        {bridge.cta}
        <span aria-hidden>→</span>
      </MagneticButton>
    </aside>
  )
}

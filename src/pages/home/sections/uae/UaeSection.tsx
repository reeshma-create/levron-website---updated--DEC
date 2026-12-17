import { useState, type CSSProperties, type PointerEvent } from 'react'
import { ClipboardList, FileCheck, Landmark, ShieldCheck, type LucideIcon } from 'lucide-react'
import { uae } from '@/content/uae'
import { CountUpStat } from '@/animations/CountUpStat'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'
import SkylineScene from '@/pages/home/sections/uae/SkylineScene'

type Market = (typeof uae.markets)[number]

function MarketFace({ market }: { market: Market }) {
  return (
    <div className="lv-uae__fan-body">
      <div>
        <p className="lv-uae__theme">{market.theme}</p>
        <h3>{market.name}</h3>
        <p className="lv-uae__value">
          <CountUpStat value={market.value} />
        </p>
        <p className="lv-uae__caption">{market.caption}</p>
      </div>
      <ul>
        {market.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {'note' in market && market.note ? <p className="lv-uae__fine">{market.note}</p> : null}
    </div>
  )
}

const JOURNEY_NODES: { label: string; icon: LucideIcon; note?: string }[] = [
  { label: 'Registered with DLD', icon: Landmark, note: uae.returns.dld.lines[0] },
  { label: 'Title deed verifiable', icon: FileCheck, note: uae.returns.dld.lines[1] },
  { label: 'Escrow for qualifying off-plan', icon: ShieldCheck, note: uae.returns.dld.lines[2] },
  { label: 'Ongoing reporting', icon: ClipboardList },
]

function SafeguardJourney() {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className="lv-uae__dld-visual">
      <div
        className={`lv-uae__journey${reduced ? ' is-still' : ''}`}
        style={{ '--chain-gold': '#' + 'C9A24B' } as CSSProperties}
      >
        <ol
          className="lv-uae__journey-list"
          aria-label="Safeguard steps: registered with the Dubai Land Department, a verifiable title deed, escrow for qualifying off-plan projects, and ongoing reporting."
        >
          {JOURNEY_NODES.map((node, index) => {
            const Icon = node.icon
            const step = String(index + 1).padStart(2, '0')
            const tipId = node.note ? `lv-journey-tip-${index}` : undefined
            return (
              <li key={node.label} className={`lv-uae__journey-item${open === index ? ' is-open' : ''}`}>
                <div className="lv-uae__journey-head">
                  <span className="lv-uae__journey-step">{step}</span>
                  <button
                    type="button"
                    className="lv-uae__journey-hit"
                    aria-label={node.label}
                    aria-describedby={tipId}
                    onClick={() => setOpen((current) => (current === index ? null : index))}
                  >
                    <span className="lv-uae__journey-node">
                      <Icon size={22} strokeWidth={1.7} aria-hidden />
                    </span>
                  </button>
                </div>
                <span className="lv-uae__journey-label">{node.label}</span>
                {node.note ? (
                  <span className="lv-uae__journey-tip" id={tipId} role="tooltip">
                    {node.note}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function MarketFan() {
  const reduced = useReducedMotion()
  const placed = [
    { market: uae.markets[1], place: 'left' as const },
    { market: uae.markets[0], place: 'center' as const },
    { market: uae.markets[2], place: 'right' as const },
  ]

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    event.currentTarget.style.setProperty('--fan-yaw', `${(-x * 18).toFixed(2)}deg`)
  }

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--fan-yaw', '0deg')
  }

  return (
    <div
      className={`lv-uae__fan${reduced ? ' lv-uae__fan--flat' : ''}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {placed.map(({ market, place }) => (
        <article
          key={market.name}
          className={`lv-uae__fan-card lv-uae__fan-card--${place}${market.name === 'Dubai' ? ' lv-uae__card--dubai' : ''}`}
        >
          <MarketFace market={market} />
        </article>
      ))}
    </div>
  )
}

export function UaeSection() {
  return (
    <section id={uae.id} className="lv-uae" aria-labelledby="lv-uae-title">
      <div className="lv-uae__banner">
        <SkylineScene />
        <div className="lv-uae__banner-text">
          <p className="lv-uae__eyebrow">{uae.eyebrow}</p>
          <h2 id="lv-uae-title">{uae.title}</h2>
          <p className="lv-uae__lead">{uae.lead}</p>
        </div>
      </div>

      <div className="lv-uae__inner">
        <div className="lv-uae__numbers">
          <h3 className="lv-uae__numbers-title">
            {uae.statsTitle[0]} <em>{uae.statsTitle[1]}</em>
          </h3>
          <div className="lv-uae__numbers-panel">
            <dl className="lv-uae__stats">
              {uae.stats.map((stat) => (
                <div key={stat.label}>
                  <dd>
                    <CountUpStat value={stat.value} />
                  </dd>
                  <dt>{stat.label}</dt>
                  {'note' in stat && stat.note ? <p className="lv-uae__stat-note">{stat.note}</p> : null}
                </div>
              ))}
            </dl>
          </div>
        </div>

        <MarketFan />

        <div className="lv-uae__returns">
          <div className="lv-uae__stage">
            <aside className="lv-uae__dld">
              <SafeguardJourney />
              <div className="lv-uae__dld-copy">
                <p className="lv-uae__dld-name">{uae.returns.dld.name}</p>
                <ul>
                  {uae.returns.dld.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <p className="lv-uae__dld-note">{uae.returns.dld.note}</p>
                <a href={uae.returns.dld.href} target="_blank" rel="noreferrer">
                  {uae.returns.dld.link}
                </a>
              </div>
            </aside>
          </div>
          <div className="lv-uae__returns-copy">
            <h3 className="lv-uae__returns-title">
              {uae.returns.kicker} <em>{uae.returns.title}</em>
            </h3>
            <p className="lv-uae__returns-lead">{uae.returns.lead}</p>
            <div className="lv-uae__returns-points">
              {uae.returns.points.map((item) => (
                <div key={item.name} className="lv-uae__return">
                  <h4>{item.name}</h4>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
            <p className="lv-uae__returns-close">{uae.returns.close}</p>
            <button type="button" onClick={() => scrollToSection('contact')}>
              {uae.cta}
            </button>
          </div>
        </div>

        <p className="lv-uae__disclaimer">{uae.disclaimer}</p>
        <p className="lv-uae__sources">
          Sources:{' '}
          {uae.sources.map((source) => (
            <a key={source.label} href={source.href} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  )
}

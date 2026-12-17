import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { globalPresence } from '@/content'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.22, 1, 0.36, 1] as const

type RegionId = (typeof globalPresence.regions)[number]['id']

/** Map stage 1200×620 — hubs + callout anchors (no lat/long grill) */
const HUBS: Record<
  RegionId,
  { x: number; y: number; labelX: number; labelY: number; side: 'left' | 'right' }
> = {
  na: { x: 248, y: 210, labelX: 118, labelY: 128, side: 'left' },
  eu: { x: 580, y: 168, labelX: 520, labelY: 72, side: 'left' },
  me: { x: 665, y: 248, labelX: 620, labelY: 340, side: 'left' },
  in: { x: 770, y: 290, labelX: 860, labelY: 250, side: 'right' },
  apac: { x: 940, y: 270, labelX: 1020, labelY: 160, side: 'right' },
}

const ROUTES: [RegionId, RegionId][] = [
  ['me', 'na'],
  ['me', 'eu'],
  ['me', 'in'],
  ['me', 'apac'],
  ['eu', 'na'],
  ['eu', 'in'],
  ['in', 'apac'],
  ['na', 'apac'],
]

const FOCUS = [
  { label: 'North America', key: 'na' as RegionId, tone: 78 },
  { label: 'Europe', key: 'eu' as RegionId, tone: 64 },
  { label: 'Middle East', key: 'me' as RegionId, tone: 88 },
  { label: 'India', key: 'in' as RegionId, tone: 72 },
  { label: 'Asia Pacific', key: 'apac' as RegionId, tone: 68 },
]

function routePath(a: RegionId, b: RegionId) {
  const p1 = HUBS[a]
  const p2 = HUBS[b]
  const mx = (p1.x + p2.x) / 2
  const my = Math.min(p1.y, p2.y) - 56 - Math.abs(p1.x - p2.x) * 0.07
  return `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`
}

type IntelMapOutlookProps = {
  eyebrow?: string
  title?: string
  line?: string
  className?: string
}

/** Live institutional globe outlook — regions, routes, corridor intelligence. */
export function IntelMapOutlook({
  eyebrow = globalPresence.label,
  title = globalPresence.title,
  line = globalPresence.line,
  className = '',
}: IntelMapOutlookProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<RegionId>('me')
  const [parallax, setParallax] = useState(0)
  const [inView, setInView] = useState(false)

  const dots = useMemo(() => {
    const pts: { x: number; y: number; r: number }[] = []
    const zones = [
      { x: 140, y: 160, w: 230, h: 180, d: 0.72 },
      { x: 235, y: 290, w: 85, h: 155, d: 0.58 },
      { x: 480, y: 105, w: 165, h: 125, d: 0.68 },
      { x: 545, y: 185, w: 140, h: 155, d: 0.62 },
      { x: 680, y: 185, w: 250, h: 200, d: 0.7 },
      { x: 880, y: 255, w: 145, h: 120, d: 0.55 },
      { x: 960, y: 385, w: 105, h: 85, d: 0.48 },
      { x: 200, y: 420, w: 90, h: 70, d: 0.4 },
    ]
    let n = 0
    for (const z of zones) {
      for (let y = z.y; y < z.y + z.h; y += 5.5) {
        for (let x = z.x; x < z.x + z.w; x += 5.5) {
          n += 1
          const j = ((n * 9301 + 49297) % 233280) / 233280
          if (j > z.d) continue
          const dx = (x - (z.x + z.w / 2)) / (z.w / 2)
          const dy = (y - (z.y + z.h / 2)) / (z.h / 2)
          if (dx * dx + dy * dy > 1.02) continue
          pts.push({ x: x + j * 2.5, y: y + (1 - j) * 1.8, r: 0.85 + j * 0.85 })
        }
      }
    }
    return pts
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => setInView(Boolean(e?.isIntersecting)),
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    let raf = 0
    let last = 0
    const tick = () => {
      raf = 0
      if (!inView) return
      const el = stageRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const mid = rect.top + rect.height * 0.5 - window.innerHeight * 0.5
      const next = Math.max(-14, Math.min(14, -mid * 0.035))
      if (Math.abs(next - last) < 0.15) return
      last = next
      setParallax(next)
    }
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(tick)
    }
    const lenis = window.__levronLenis
    lenis?.on('scroll', onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      if (raf) cancelAnimationFrame(raf)
      lenis?.off('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
    }
  }, [reduced, inView])

  const region = globalPresence.regions.find((r) => r.id === active)!

  return (
    <div
      ref={rootRef}
      className={`intel-map${inView ? ' is-live' : ''}${className ? ` ${className}` : ''}`}
      aria-label={eyebrow}
    >
      <div className="intel-map__chrome">
        <div className="intel-map__chrome-left">
          <span className="intel-map__eyebrow">{eyebrow}</span>
          <h2 className="intel-map__title">{title}</h2>
          <p className="intel-map__line">{line}</p>
        </div>
        <div className="intel-map__chrome-right">
          <span className="intel-map__live">
            <i />
            Live update
          </span>
          <div className="intel-map__tabs" role="tablist" aria-label="Regions">
            {globalPresence.regions.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={active === r.id}
                className={active === r.id ? 'is-active' : undefined}
                onClick={() => setActive(r.id)}
                onMouseEnter={() => setActive(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={stageRef}
        className="intel-map__stage"
        style={reduced ? undefined : { transform: `translate3d(0, ${parallax}px, 0)` }}
      >
        <div className="intel-map__glow intel-map__glow--a" aria-hidden />
        <div className="intel-map__glow intel-map__glow--b" aria-hidden />
        <div className="intel-map__particles" aria-hidden />

        <svg className="intel-map__svg" viewBox="0 0 1200 620" role="img" aria-label="Global investment network">
          <defs>
            <linearGradient id="intelRoute" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2a6b52" stopOpacity="0.25" />
              <stop offset="40%" stopColor="#d4b06a" stopOpacity="1" />
              <stop offset="100%" stopColor="#3d9b6a" stopOpacity="0.35" />
            </linearGradient>
            <radialGradient id="intelNode" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f0e0b8" stopOpacity="1" />
              <stop offset="40%" stopColor="#d4b06a" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#d4b06a" stopOpacity="0" />
            </radialGradient>
            <filter id="intelBlur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="1200" height="620" fill="#020604" />

          <g className="intel-map__dots">
            {dots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="rgba(61,155,106,0.7)" />
            ))}
          </g>

          <g fill="none" filter="url(#intelBlur)">
            {ROUTES.map(([a, b], idx) => {
              const lit = a === active || b === active
              const d = routePath(a, b)
              return (
                <g key={`${a}-${b}`}>
                  <path
                    d={d}
                    stroke="rgba(212,176,106,0.22)"
                    strokeWidth="7"
                    opacity={lit ? 0.7 : 0.16}
                  />
                  <path
                    className={`intel-map__route${lit ? ' is-lit' : ''}`}
                    d={d}
                    stroke="url(#intelRoute)"
                    strokeWidth={lit ? 2.4 : 1.2}
                    opacity={lit ? 1 : 0.3}
                  />
                  <circle className={`intel-map__flow${lit ? ' is-lit' : ''}`} r="3.4" fill="#d4b06a">
                    <animateMotion
                      dur={`${3.8 + (idx % 4) * 0.55}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                </g>
              )
            })}
          </g>

          {globalPresence.regions.map((r) => {
            const h = HUBS[r.id]
            const on = active === r.id
            return (
              <g
                key={r.id}
                className={`intel-map__hub${on ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(r.id)}
                onFocus={() => setActive(r.id)}
                tabIndex={0}
                role="button"
                aria-label={r.label}
                aria-pressed={on}
              >
                <line
                  x1={h.x}
                  y1={h.y}
                  x2={h.labelX}
                  y2={h.labelY + 28}
                  stroke={on ? 'rgba(212,176,106,0.85)' : 'rgba(212,176,106,0.28)'}
                  strokeWidth="1"
                />
                <circle cx={h.x} cy={h.y} r={on ? 30 : 18} fill="url(#intelNode)" />
                <circle
                  className="intel-map__pulse"
                  cx={h.x}
                  cy={h.y}
                  r="10"
                  fill="none"
                  stroke="#d4b06a"
                  strokeWidth={on ? 1.6 : 1}
                />
                <circle
                  cx={h.x}
                  cy={h.y}
                  r={r.id === 'me' ? 5 : 3.5}
                  fill={on ? '#f0e0b8' : '#3d9b6a'}
                />
              </g>
            )
          })}
        </svg>

        {globalPresence.regions.map((r) => {
          const h = HUBS[r.id]
          const on = active === r.id
          return (
            <button
              key={`card-${r.id}`}
              type="button"
              className={`intel-map__pin${on ? ' is-active' : ''}${h.side === 'right' ? ' is-right' : ''}`}
              style={{ left: `${(h.labelX / 1200) * 100}%`, top: `${(h.labelY / 620) * 100}%` }}
              onMouseEnter={() => setActive(r.id)}
              onFocus={() => setActive(r.id)}
              onClick={() => setActive(r.id)}
            >
              <span className="intel-map__pin-kicker">{r.label}</span>
              <strong>{r.card.title}</strong>
              <em>{r.id === 'me' ? 'HQ · DIFC' : 'Market focus'}</em>
            </button>
          )
        })}

        <AnimatePresence mode="wait">
          <motion.aside
            key={region.id}
            className="intel-map__focus-card"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease }}
          >
            <span>Selected corridor</span>
            <strong>{region.card.title}</strong>
            <p>{region.card.body}</p>
          </motion.aside>
        </AnimatePresence>
      </div>

      <div className="intel-map__floor">
        <article className="intel-map__floor-card">
          <header>
            <span>Corridor focus</span>
            <strong>Market attention</strong>
          </header>
          <ul>
            {FOCUS.map((item) => (
              <li key={item.key} className={active === item.key ? 'is-on' : undefined}>
                <button type="button" onClick={() => setActive(item.key)} onMouseEnter={() => setActive(item.key)}>
                  <span>{item.label}</span>
                  <div className="intel-map__bar" aria-hidden>
                    <i style={{ width: inView ? `${item.tone}%` : '0%' }} />
                  </div>
                  <em>{active === item.key ? 'Active' : 'View'}</em>
                </button>
              </li>
            ))}
          </ul>
        </article>

        <article className="intel-map__floor-card intel-map__floor-card--chart">
          <header>
            <span>Outlook signal</span>
            <strong>Structural attention</strong>
          </header>
          <div className="intel-map__linechart" aria-hidden>
            <svg viewBox="0 0 320 90" preserveAspectRatio="none">
              <defs>
                <linearGradient id="intelArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4b06a" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#d4b06a" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className={inView ? 'is-draw' : ''}
                d="M0 70 C40 66, 60 40, 90 48 C120 56, 140 28, 170 34 C200 40, 220 18, 250 26 C280 34, 300 22, 320 30 L320 90 L0 90 Z"
                fill="url(#intelArea)"
              />
              <path
                className={inView ? 'is-draw' : ''}
                d="M0 70 C40 66, 60 40, 90 48 C120 56, 140 28, 170 34 C200 40, 220 18, 250 26 C280 34, 300 22, 320 30"
                fill="none"
                stroke="#d4b06a"
                strokeWidth="2"
              />
              <circle cx="250" cy="26" r="4" fill="#d4b06a" />
            </svg>
            <span className="intel-map__chip">Watching</span>
          </div>
        </article>

        <article className="intel-map__floor-card">
          <header>
            <span>Intelligence</span>
            <strong>Themes in view</strong>
          </header>
          <ul className="intel-map__theme-list">
            {globalPresence.storyCards.map((c) => (
              <li key={c.title}>
                <strong>{c.title}</strong>
                <span>{c.body}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  )
}

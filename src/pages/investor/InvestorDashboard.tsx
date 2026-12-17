import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Download,
  FileText,
  FolderLock,
  Minus,
  PieChart,
  ScrollText,
  TrendingUp,
} from 'lucide-react'
import { investorPortal } from '@/content/investorPortal'
import type { DashboardTabId } from '@/content/investorPortal'
import {
  formatInr,
  formatInrSigned,
  jackDemo,
} from '@/content/investorDashboardDemo'
import { fadeUp } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'
import { onboardingPath } from '@/pages/investor/useInvestorRoute'

const TAB_ICONS: Record<DashboardTabId, typeof PieChart> = {
  portfolio: PieChart,
  performance: TrendingUp,
  documents: FileText,
  transactions: ScrollText,
  reports: FolderLock,
  announcements: Bell,
}

const CHART_W = 640
const CHART_H = 200
const CHART_PAD = { top: 16, right: 12, bottom: 28, left: 12 }

function GrowthChart() {
  const { performanceTimeline } = jackDemo
  const plotW = CHART_W - CHART_PAD.left - CHART_PAD.right
  const plotH = CHART_H - CHART_PAD.top - CHART_PAD.bottom

  const { path, areaPath, points, min, max } = useMemo(() => {
    const values = performanceTimeline.map((p) => p.value)
    const lo = Math.min(...values) * 0.98
    const hi = Math.max(...values) * 1.02
    const range = hi - lo || 1

    const pts = performanceTimeline.map((p, i) => {
      const x = CHART_PAD.left + (i / (performanceTimeline.length - 1)) * plotW
      const y = CHART_PAD.top + plotH - ((p.value - lo) / range) * plotH
      return { ...p, x, y }
    })

    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${CHART_PAD.top + plotH} L ${pts[0].x.toFixed(1)} ${CHART_PAD.top + plotH} Z`

    return { path: line, areaPath: area, points: pts, min: lo, max: hi }
  }, [performanceTimeline, plotW, plotH])

  return (
    <div className="inv-dash__chart-wrap">
      <div className="inv-dash__chart-meta">
        <span>{formatInr(min)}</span>
        <span className="inv-dash__chart-meta--highlight">{formatInr(max)}</span>
      </div>
      <svg
        className="inv-dash__chart-svg"
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        role="img"
        aria-label={`Illustrative portfolio growth from ${formatInr(performanceTimeline[0].value)} to ${formatInr(performanceTimeline[performanceTimeline.length - 1].value)} over ${jackDemo.horizonMonths} months`}
      >
        <defs>
          <linearGradient id="inv-chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(212, 176, 106, 0.35)" />
            <stop offset="100%" stopColor="rgba(212, 176, 106, 0)" />
          </linearGradient>
          <linearGradient id="inv-chart-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c9a84c" />
            <stop offset="100%" stopColor="#d4b06a" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={CHART_PAD.left}
            x2={CHART_W - CHART_PAD.right}
            y1={CHART_PAD.top + plotH * f}
            y2={CHART_PAD.top + plotH * f}
            className="inv-dash__chart-grid"
          />
        ))}
        <path d={areaPath} fill="url(#inv-chart-fill)" />
        <motion.path
          d={path}
          fill="none"
          stroke="url(#inv-chart-line)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
        {points.map((p, i) =>
          i === 0 || i === points.length - 1 ? (
            <g key={p.label}>
              <circle cx={p.x} cy={p.y} r="5" className="inv-dash__chart-dot" />
              <circle cx={p.x} cy={p.y} r="9" className="inv-dash__chart-dot-ring" />
            </g>
          ) : null,
        )}
        {points.map((p) => (
          <text key={`lbl-${p.label}`} x={p.x} y={CHART_H - 6} className="inv-dash__chart-label" textAnchor="middle">
            {p.label}
          </text>
        ))}
      </svg>
      <p className="inv-dash__chart-note">{jackDemo.disclaimer}</p>
    </div>
  )
}

function AllocationRing() {
  const { allocation } = jackDemo
  const r = 54
  const c = 2 * Math.PI * r
  let offset = 0

  const segments = allocation.map((item) => {
    const dash = (item.weight / 100) * c
    const seg = { ...item, dash, offset }
    offset += dash
    return seg
  })

  return (
    <div className="inv-dash__ring-wrap">
      <svg className="inv-dash__ring" viewBox="0 0 140 140" aria-hidden>
        <circle cx="70" cy="70" r={r} className="inv-dash__ring-track" />
        {segments.map((seg) => (
          <circle
            key={seg.opportunityId}
            cx="70"
            cy="70"
            r={r}
            className={`inv-dash__ring-seg inv-dash__ring-seg--${seg.accent}`}
            strokeDasharray={`${seg.dash} ${c - seg.dash}`}
            strokeDashoffset={-seg.offset + c * 0.25}
          />
        ))}
      </svg>
      <div className="inv-dash__ring-center">
        <span>Allocated</span>
        <strong>{formatInr(jackDemo.portfolio.currentValue, { compact: true })}</strong>
      </div>
    </div>
  )
}

export function InvestorDashboard() {
  const navigate = useNavigate()
  const { session } = useInvestor()
  const [tab, setTab] = useState<DashboardTabId>('portfolio')
  const { portfolio } = jackDemo

  useEffect(() => {
    if (!session.investorId) {
      navigate(onboardingPath(session), { replace: true })
    }
  }, [session, navigate])

  if (!session.investorId) return null

  const displayName = jackDemo.investorName
  const displayId = session.investorId ?? jackDemo.investorId

  return (
    <InvestorShell variant="workspace" showProgress={false}>
      <motion.div className="inv-dash" initial="initial" animate="animate" variants={fadeUp}>
        <nav className="inv-dash__nav" aria-label="Dashboard navigation">
          <Link to="/investor/id" className="inv-dash__back">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            {investorPortal.dashboard.backCta}
          </Link>
          <Link to="/investor" className="inv-dash__exit-portal">
            {investorPortal.dashboard.exitPortalCta}
          </Link>
        </nav>

        <header className="inv-dash__hero">
          <div className="inv-dash__hero-copy">
            <span className="inv-eyebrow">{investorPortal.dashboard.eyebrow}</span>
            <h1 className="inv-title inv-title--sm">
              {displayName}&rsquo;s portfolio
            </h1>
            <p className="inv-dash__hero-lead">
              Partner since {jackDemo.investedSince} &middot;{' '}
              <span className="inv-dash__id-chip">{displayId}</span>
            </p>
            <span className="inv-dash__demo-pill">{jackDemo.disclaimer}</span>
          </div>

          <motion.div
            className="inv-dash__hero-value"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
          >
            <span className="inv-dash__hero-label">Current value</span>
            <strong className="inv-dash__hero-amount">{formatInr(portfolio.currentValue)}</strong>
            <div className="inv-dash__hero-stats">
              <div>
                <span>Invested</span>
                <em>{formatInr(portfolio.initialInvestment)}</em>
              </div>
              <div>
                <span>Gain</span>
                <em className="inv-dash__gain">
                  <ArrowUpRight size={14} aria-hidden />
                  {formatInr(portfolio.gainAmount)} ({portfolio.gainPercent}%)
                </em>
              </div>
              <div>
                <span>Horizon</span>
                <em>{jackDemo.horizonMonths} months</em>
              </div>
            </div>
          </motion.div>
        </header>

        <div className="inv-dash__sparkline">
          <GrowthChart />
        </div>

        <nav className="inv-dash__tabs" aria-label="Dashboard sections">
          {investorPortal.dashboard.tabs.map((t) => {
            const TabIcon = TAB_ICONS[t.id]
            return (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? 'is-active' : undefined}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
              >
                <TabIcon size={16} strokeWidth={1.5} aria-hidden />
                {t.label}
              </button>
            )
          })}
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            className="inv-dash__panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
          >
            {tab === 'portfolio' ? (
              <>
                <div className="inv-dash__panel-head">
                  <PieChart size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Mandate allocation</h2>
                    <p>Illustrative split across {jackDemo.allocation.length} partner mandates.</p>
                  </div>
                  <span className="inv-dash__badge">Demo</span>
                </div>
                <div className="inv-dash__portfolio">
                  <AllocationRing />
                  <ul className="inv-dash__alloc-list">
                    {jackDemo.allocation.map((item, i) => (
                      <motion.li
                        key={item.opportunityId}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.08 }}
                      >
                        <span className={`inv-dash__alloc-dot inv-dash__alloc-dot--${item.accent}`} />
                        <div>
                          <strong>{item.title}</strong>
                          <span>{item.weight}% of portfolio</span>
                        </div>
                        <em>{formatInr(item.value)}</em>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </>
            ) : null}

            {tab === 'performance' ? (
              <>
                <div className="inv-dash__panel-head">
                  <TrendingUp size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Growth over time</h2>
                    <p>
                      Illustrative INR curve from {formatInr(portfolio.initialInvestment)} to{' '}
                      {formatInr(portfolio.currentValue)}, not live returns.
                    </p>
                  </div>
                  <span className="inv-dash__badge">Illustrative</span>
                </div>
                <GrowthChart />
                <div className="inv-dash__perf-grid">
                  <article>
                    <span>Starting value</span>
                    <strong>{formatInr(performanceTimelineStart())}</strong>
                  </article>
                  <article>
                    <span>Latest value</span>
                    <strong>{formatInr(portfolio.currentValue)}</strong>
                  </article>
                  <article>
                    <span>Total return</span>
                    <strong className="inv-dash__gain">+{portfolio.gainPercent}%</strong>
                  </article>
                </div>
              </>
            ) : null}

            {tab === 'documents' ? (
              <>
                <div className="inv-dash__panel-head">
                  <FileText size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Governance vault</h2>
                    <p>Subscription docs, compliance letters, and statements, demo labels only.</p>
                  </div>
                  <span className="inv-dash__badge">Preview</span>
                </div>
                <ul className="inv-dash__doc-list">
                  {jackDemo.documents.map((doc, i) => (
                    <motion.li
                      key={doc.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <div className="inv-dash__doc-icon">
                        <FileText size={18} strokeWidth={1.5} />
                      </div>
                      <div className="inv-dash__doc-body">
                        <strong>{doc.title}</strong>
                        <span>
                          {doc.type} &middot; {doc.date}
                        </span>
                      </div>
                      <span className="inv-dash__doc-status">{doc.status}</span>
                      <button type="button" className="inv-dash__doc-dl" aria-label={`Download ${doc.title} (demo)`}>
                        <Download size={16} strokeWidth={1.5} />
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </>
            ) : null}

            {tab === 'transactions' ? (
              <>
                <div className="inv-dash__panel-head">
                  <ScrollText size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Capital activity</h2>
                    <p>Illustrative ledger, initial investment and sample movements.</p>
                  </div>
                  <span className="inv-dash__badge">Demo</span>
                </div>
                <ul className="inv-dash__tx-list">
                  {jackDemo.transactions.map((tx, i) => (
                    <motion.li
                      key={tx.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className={`inv-dash__tx inv-dash__tx--${tx.direction}`}
                    >
                      <div className="inv-dash__tx-icon">
                        {tx.direction === 'in' ? (
                          <ArrowDownRight size={16} />
                        ) : tx.direction === 'out' ? (
                          <ArrowUpRight size={16} />
                        ) : (
                          <Minus size={16} />
                        )}
                      </div>
                      <div className="inv-dash__tx-body">
                        <strong>{tx.label}</strong>
                        <span>{tx.detail}</span>
                      </div>
                      <time>{tx.date}</time>
                      <em>{formatInrSigned(tx.amount, tx.direction)}</em>
                    </motion.li>
                  ))}
                </ul>
              </>
            ) : null}

            {tab === 'reports' ? (
              <>
                <div className="inv-dash__panel-head">
                  <FolderLock size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Stewardship reports</h2>
                    <p>Quarterly and annual narratives prepared for partners, illustrative.</p>
                  </div>
                  <span className="inv-dash__badge">Preview</span>
                </div>
                <div className="inv-dash__report-grid">
                  {jackDemo.reports.map((rpt, i) => (
                    <motion.article
                      key={rpt.id}
                      className="inv-dash__report-card"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <span className="inv-dash__report-tag">{rpt.tag}</span>
                      <h3>{rpt.title}</h3>
                      <p className="inv-dash__report-period">{rpt.period}</p>
                      <p>{rpt.summary}</p>
                      <button type="button" className="inv-dash__report-cta">
                        View preview
                      </button>
                    </motion.article>
                  ))}
                </div>
              </>
            ) : null}

            {tab === 'announcements' ? (
              <>
                <div className="inv-dash__panel-head">
                  <Bell size={20} strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2>Partner notices</h2>
                    <p>Curated updates from the Levron private desk, demo content.</p>
                  </div>
                  <span className="inv-dash__badge">Demo</span>
                </div>
                <ul className="inv-dash__ann-list">
                  {jackDemo.announcements.map((ann, i) => (
                    <motion.li
                      key={ann.id}
                      className={`inv-dash__ann inv-dash__ann--${ann.accent}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <time>{ann.date}</time>
                      <div>
                        <strong>{ann.title}</strong>
                        <p>{ann.body}</p>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </InvestorShell>
  )
}

function performanceTimelineStart(): number {
  return jackDemo.performanceTimeline[0].value
}

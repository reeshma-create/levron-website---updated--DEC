import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  Bell,
  Download,
  FileText,
  FolderLock,
  Fingerprint,
  LayoutDashboard,
  Lock,
  PieChart,
  ScrollText,
  TrendingUp,
} from 'lucide-react'
import { clientPortal } from '@/content'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.22, 1, 0.36, 1] as const

type Phase = 'gate' | 'login' | 'dash'

const MODULE_ICONS = [
  LayoutDashboard,
  PieChart,
  TrendingUp,
  FileText,
  FolderLock,
  ScrollText,
  Bell,
  Download,
  Activity,
] as const

/**
 * Private wealth portal journey:
 * 1) Full-screen access gate → 2) glass login → 3) animated dashboard.
 * Preview only — no authentication.
 */
export function ClientPortalSection() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const [phase, setPhase] = useState<Phase>('gate')
  const [progress, setProgress] = useState(0)
  const [dashIn, setDashIn] = useState(false)
  const [authPulse, setAuthPulse] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const mq = window.matchMedia('(max-width: 800px)')

    const measure = () => {
      if (reduced || mq.matches) {
        section.style.height = ''
        return
      }
      section.style.height = `${window.innerHeight * 3.15}px`
    }

    const update = () => {
      let p = 0
      if (reduced || mq.matches) {
        const rect = section.getBoundingClientRect()
        const total = section.offsetHeight || window.innerHeight
        p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - rect.top) / total))
      } else {
        const scrollable = section.offsetHeight - window.innerHeight
        if (scrollable <= 1) return
        const top = section.getBoundingClientRect().top
        const scrolled = Math.min(scrollable, Math.max(0, -top))
        p = scrolled / scrollable
      }
      setProgress(p)

      if (p < 0.28) setPhase('gate')
      else if (p < 0.58) setPhase('login')
      else setPhase('dash')
    }

    measure()
    update()
    const onFrame = () => {
      measure()
      update()
    }
    const lenis = window.__levronLenis
    lenis?.on('scroll', update)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', onFrame)
    mq.addEventListener?.('change', onFrame)
    return () => {
      lenis?.off('scroll', update)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', onFrame)
      mq.removeEventListener?.('change', onFrame)
      section.style.height = ''
    }
  }, [reduced])

  useEffect(() => {
    if (phase === 'login') {
      setAuthPulse(true)
      setDashIn(false)
      const t = window.setTimeout(() => setAuthPulse(false), 1600)
      return () => window.clearTimeout(t)
    }
    if (phase === 'dash') {
      const t = window.setTimeout(() => setDashIn(true), reduced ? 0 : 180)
      return () => window.clearTimeout(t)
    }
    setDashIn(false)
  }, [phase, reduced])

  return (
    <section
      ref={sectionRef}
      id={clientPortal.id}
      className={`portal-lux portal-lux--${phase}`}
      aria-label={clientPortal.label}
    >
      <div className="portal-lux__sticky">
        <AnimatePresence mode="wait">
          {phase === 'gate' ? (
            <motion.div
              key="gate"
              className="portal-lux__gate"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.85, ease }}
            >
              <div className="portal-lux__aura" aria-hidden />
              <span className="portal-lux__badge">{clientPortal.badge}</span>
              <h2 className="portal-lux__title">{clientPortal.title}</h2>
              <p className="portal-lux__line">{clientPortal.line}</p>
              <div className="portal-lux__enter" aria-hidden>
                <span className="portal-lux__enter-ring" />
                <span className="portal-lux__enter-core" />
              </div>
              <p className="portal-lux__hint">{clientPortal.enterHint}</p>
              <Link to="/investor" className="portal-lux__enter-portal">
                {clientPortal.enterCta}
              </Link>
            </motion.div>
          ) : null}

          {phase === 'login' ? (
            <motion.div
              key="login"
              className="portal-lux__login"
              initial={reduced ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.9, ease }}
            >
              <div className="portal-lux__glass">
                <header className="portal-lux__login-head">
                  <Lock size={18} strokeWidth={1.6} aria-hidden />
                  <div>
                    <span>Levron Private</span>
                    <strong>Secure access</strong>
                  </div>
                </header>

                <label className="portal-lux__field">
                  <span>{clientPortal.clientIdLabel}</span>
                  <input
                    type="text"
                    value="LG-····-8421"
                    readOnly
                    tabIndex={-1}
                    aria-readonly
                    autoComplete="off"
                    name="portal-preview-id"
                    data-form-type="other"
                  />
                </label>
                <label className="portal-lux__field">
                  <span>{clientPortal.passwordLabel}</span>
                  <input
                    type="password"
                    value="••••••••••"
                    readOnly
                    tabIndex={-1}
                    aria-readonly
                    autoComplete="off"
                    name="portal-preview-secret"
                    data-form-type="other"
                  />
                </label>

                <div className="portal-lux__login-actions">
                  <button
                    type="button"
                    className="portal-lux__secure-btn"
                    disabled
                    aria-disabled="true"
                    title="Secure portal authentication is not available yet"
                  >
                    {clientPortal.loginLabel}
                  </button>
                  <div className={`portal-lux__bio${authPulse ? ' is-pulse' : ''}`} aria-hidden>
                    <Fingerprint size={28} strokeWidth={1.4} />
                    <span>Biometric</span>
                  </div>
                </div>
                <p className="portal-lux__auth-note">{clientPortal.authNote}</p>
              </div>
            </motion.div>
          ) : null}

          {phase === 'dash' ? (
            <motion.div
              key="dash"
              className={`portal-lux__dash${dashIn ? ' is-in' : ''}`}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              <header className="portal-lux__dash-bar">
                <div>
                  <span className="portal-lux__badge">{clientPortal.badge}</span>
                  <h3>Client workspace</h3>
                </div>
                <span className="portal-lux__status">Preview mode</span>
              </header>

              <div className="portal-lux__grid">
                <article className="portal-lux__card portal-lux__card--hero" data-i="1">
                  <header>
                    <LayoutDashboard size={16} />
                    <span>Portfolio Overview</span>
                  </header>
                  <strong className="portal-lux__metric">Illustrative</strong>
                  <p>Balanced long horizon view</p>
                  <div className="portal-lux__meter">
                    <i style={{ width: dashIn ? '72%' : '0%' }} />
                  </div>
                </article>

                <article className="portal-lux__card" data-i="2">
                  <header>
                    <PieChart size={16} />
                    <span>Investment Allocation</span>
                  </header>
                  <div className="portal-lux__donut" aria-hidden>
                    <svg viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                      <circle
                        className={dashIn ? 'is-draw' : ''}
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#d4b06a"
                        strokeWidth="4"
                        strokeDasharray="55 88"
                        strokeLinecap="round"
                        transform="rotate(-90 18 18)"
                      />
                    </svg>
                  </div>
                </article>

                <article className="portal-lux__card" data-i="3">
                  <header>
                    <TrendingUp size={16} />
                    <span>Performance</span>
                  </header>
                  <div className="portal-lux__bars" aria-hidden>
                    {[40, 55, 48, 70, 62, 78, 68].map((h, i) => (
                      <i key={i} style={{ height: dashIn ? `${h}%` : '8%', transitionDelay: `${i * 60}ms` }} />
                    ))}
                  </div>
                </article>

                {clientPortal.modules.slice(3).map((label, i) => {
                  const Icon = MODULE_ICONS[(i + 3) % MODULE_ICONS.length]
                  return (
                    <article key={label} className="portal-lux__card" data-i={String(i + 4)}>
                      <header>
                        <Icon size={16} />
                        <span>{label}</span>
                      </header>
                      <div className="portal-lux__lines" aria-hidden>
                        <em />
                        <em />
                        <em />
                      </div>
                    </article>
                  )
                })}

                <article className="portal-lux__card portal-lux__card--timeline" data-i="9">
                  <header>
                    <Activity size={16} />
                    <span>Recent Activity</span>
                  </header>
                  <ul>
                    <li>
                      <time>Today</time>
                      <span>Report available</span>
                    </li>
                    <li>
                      <time>This week</time>
                      <span>Statement prepared</span>
                    </li>
                    <li>
                      <time>This month</time>
                      <span>Vault updated</span>
                    </li>
                  </ul>
                </article>
              </div>

              <p className="portal-lux__note">{clientPortal.previewNote}</p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="portal-lux__scrub" aria-hidden>
          <i style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </section>
  )
}

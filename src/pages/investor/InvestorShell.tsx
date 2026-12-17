import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { useInvestor } from '@/pages/investor/InvestorContext'
import { onboardingPath } from '@/pages/investor/useInvestorRoute'

const ONBOARDING_STEPS = [
  { id: 'access', label: 'Access', match: /^\/investor(\/auth|$)/ },
  { id: 'profile', label: 'Profile', match: /\/register/ },
  { id: 'kyc', label: 'KYC', match: /\/kyc/ },
  { id: 'opportunities', label: 'Opportunities', match: /\/opportunities/ },
  { id: 'id', label: 'Investor ID', match: /\/id/ },
  { id: 'workspace', label: 'Workspace', match: /\/dashboard/ },
] as const

type InvestorShellProps = {
  children: React.ReactNode
  /** Hide progress ribbon on landing */
  showProgress?: boolean
  /** Compact header for dashboard */
  variant?: 'onboarding' | 'workspace'
}

export function InvestorShell({
  children,
  showProgress = true,
  variant = 'onboarding',
}: InvestorShellProps) {
  const { session } = useInvestor()
  const { pathname } = useLocation()

  const activeIndex = ONBOARDING_STEPS.findIndex((s) => s.match.test(pathname))
  const progress = activeIndex >= 0 ? ((activeIndex + 1) / ONBOARDING_STEPS.length) * 100 : 0

  return (
    <div className={`inv-portal inv-portal--${variant}`}>
      <header className="inv-portal__header">
        <Link to={session.investorId ? '/investor/dashboard' : '/investor'} className="inv-portal__brand">
          <span className="inv-portal__brand-mark" aria-hidden />
          <span>
            <strong>{investorPortal.brand}</strong>
            <em>{investorPortal.product}</em>
          </span>
        </Link>

        {variant === 'workspace' ? (
          <div className="inv-portal__header-actions">
            {session.investorId ? (
              <span className="inv-portal__id-chip">{session.investorId}</span>
            ) : null}
            <Link to="/" className="inv-portal__exit">
              {investorPortal.landing.secondaryCta}
            </Link>
          </div>
        ) : session.investorId ? (
          <span className="inv-portal__id-chip">{session.investorId}</span>
        ) : (
          <Link to="/" className="inv-portal__exit">
            {investorPortal.landing.secondaryCta}
          </Link>
        )}
      </header>

      {showProgress && variant === 'onboarding' ? (
        <div className="inv-portal__ribbon" aria-label="Onboarding progress">
          <motion.div
            className="inv-portal__ribbon-fill"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
          <ol className="inv-portal__steps">
            {ONBOARDING_STEPS.map((step, i) => (
              <li
                key={step.id}
                className={i <= activeIndex ? 'is-done' : undefined}
                aria-current={i === activeIndex ? 'step' : undefined}
              >
                {step.label}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <main className="inv-portal__main">{children}</main>

      <footer className="inv-portal__footer">
        <p>{investorPortal.previewNote}</p>
        <span>DIFC · Dubai</span>
      </footer>

      {/* Decorative layer last in DOM so it never intercepts form focus/clicks */}
      <div className="inv-portal__ambient" aria-hidden>
        <span className="inv-portal__glow inv-portal__glow--gold" />
        <span className="inv-portal__glow inv-portal__glow--emerald" />
        <span className="inv-portal__grain" />
      </div>
    </div>
  )
}

/** Redirect helper path for dashboard gate */
export { onboardingPath }

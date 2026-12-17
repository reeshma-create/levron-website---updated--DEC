import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import type { AuthProviderId } from '@/content/investorPortal'
import { staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { AppleIcon, EmailIcon, GoogleIcon, MicrosoftIcon } from '@/pages/investor/ProviderIcons'

const SSO_PROVIDERS = investorPortal.auth.providers.filter((p) => p.id !== 'email')

const ICONS: Record<Exclude<AuthProviderId, 'email'>, typeof GoogleIcon> = {
  google: GoogleIcon,
  apple: AppleIcon,
  microsoft: MicrosoftIcon,
}

export function InvestorAuth() {
  return (
    <InvestorShell>
      <motion.div
        className="inv-auth"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.auth.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.auth.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.auth.lead}
        </motion.p>

        <motion.div className="inv-auth__providers" variants={staggerItem}>
          {SSO_PROVIDERS.map((p) => {
            const Icon = ICONS[p.id]
            return (
              <Link
                key={p.id}
                to={`/investor/auth/${p.id}`}
                className="inv-auth__provider"
              >
                <Icon className="inv-auth__icon" />
                <span>{p.label}</span>
              </Link>
            )
          })}
          <Link to="/investor/auth/email" className="inv-auth__provider inv-auth__provider--email">
            <EmailIcon className="inv-auth__icon" />
            <span>Continue with Email</span>
          </Link>
        </motion.div>

        <motion.p className="inv-note" variants={staggerItem}>
          Preview only. No credentials are transmitted.
        </motion.p>
      </motion.div>
    </InvestorShell>
  )
}

/** Brief SSO simulation then forward to registration */
export function InvestorAuthCallback({ provider }: { provider: Exclude<AuthProviderId, 'email'> }) {
  const navigate = useNavigate()
  const label =
    provider === 'google'
      ? 'Continue with Google'
      : provider === 'apple'
        ? 'Continue with Apple'
        : 'Continue with Microsoft'

  useEffect(() => {
    const t = window.setTimeout(() => navigate('/investor/register', { replace: true }), 1100)
    return () => window.clearTimeout(t)
  }, [navigate])

  return (
    <InvestorShell>
      <motion.div
        className="inv-auth-callback"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="inv-auth-callback__ring" aria-hidden />
        <h1>{label}</h1>
        <p>Establishing a secure preview session…</p>
      </motion.div>
    </InvestorShell>
  )
}

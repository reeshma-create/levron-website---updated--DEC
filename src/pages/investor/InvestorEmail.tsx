import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'

export function InvestorEmail() {
  const navigate = useNavigate()
  const { session, setProvider, updateProfile } = useInvestor()
  const [email, setEmail] = useState(session.profile.email)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!session.provider) setProvider('email')
  }, [session.provider, setProvider])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.')
      return
    }
    setProvider('email')
    updateProfile({ email: trimmed })
    navigate('/investor/register')
  }

  return (
    <InvestorShell>
      <motion.div
        className="inv-email"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.auth.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.auth.emailTitle}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.auth.emailLead}
        </motion.p>

        <form className="inv-form" onSubmit={submit}>
          <label className="inv-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder="you@institution.com"
            />
          </label>
          {error ? <p className="inv-field-error">{error}</p> : null}
          <button type="submit" className="inv-btn inv-btn--gold">
            Continue
          </button>
        </form>
      </motion.div>
    </InvestorShell>
  )
}

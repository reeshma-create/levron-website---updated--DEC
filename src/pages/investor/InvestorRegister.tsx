import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'
import { profileComplete } from '@/pages/investor/useInvestorRoute'

const INVESTOR_TYPES = [
  { value: 'individual', label: 'Individual' },
  { value: 'family-office', label: 'Family office' },
  { value: 'institution', label: 'Institution' },
] as const

export function InvestorRegister() {
  const navigate = useNavigate()
  const { session, updateProfile } = useInvestor()
  const [fullName, setFullName] = useState(session.profile.fullName)
  const [email, setEmail] = useState(session.profile.email)
  const [residency, setResidency] = useState(session.profile.residency)
  const [investorType, setInvestorType] = useState(session.profile.investorType)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!session.provider) navigate('/investor/auth', { replace: true })
  }, [session.provider, navigate])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim() || !residency.trim()) {
      setError('Please complete all fields.')
      return
    }
    updateProfile({ fullName: fullName.trim(), email: email.trim(), residency: residency.trim(), investorType })
    navigate('/investor/kyc')
  }

  if (!session.provider) return null

  return (
    <InvestorShell>
      <motion.div
        className="inv-register"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.register.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.register.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.register.lead}
        </motion.p>

        <form className="inv-form inv-form--wide" onSubmit={submit}>
          <label className="inv-field">
            <span>Full legal name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              placeholder="As on official documents"
            />
          </label>
          <label className="inv-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              autoComplete="email"
              placeholder="you@institution.com"
            />
          </label>
          <label className="inv-field">
            <span>Country of residence</span>
            <input
              type="text"
              value={residency}
              onChange={(e) => setResidency(e.target.value)}
              placeholder="e.g. United Arab Emirates"
            />
          </label>
          <fieldset className="inv-fieldset">
            <legend>Investor type</legend>
            <div className="inv-segment">
              {INVESTOR_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={investorType === t.value ? 'is-active' : undefined}
                  onClick={() => setInvestorType(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>
          {error ? <p className="inv-field-error">{error}</p> : null}
          <button type="submit" className="inv-btn inv-btn--gold">
            Continue to verification
          </button>
        </form>

        {profileComplete(session) ? (
          <p className="inv-note">Profile saved in this preview session only.</p>
        ) : null}
      </motion.div>
    </InvestorShell>
  )
}

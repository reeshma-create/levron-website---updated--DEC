import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'

export function InvestorKyc() {
  const navigate = useNavigate()
  const { session, completeKyc } = useInvestor()
  const [step, setStep] = useState(0)
  const steps = investorPortal.kyc.steps

  useEffect(() => {
    if (!session.provider || !session.profile.fullName) {
      navigate('/investor/register', { replace: true })
    }
  }, [session.provider, session.profile.fullName, navigate])

  const current = steps[step]
  const isLast = step === steps.length - 1

  const next = () => {
    if (isLast) {
      completeKyc()
      navigate('/investor/opportunities')
      return
    }
    setStep((s) => s + 1)
  }

  if (!session.provider) return null

  return (
    <InvestorShell>
      <motion.div className="inv-kyc" variants={staggerContainer} initial="initial" animate="animate">
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.kyc.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.kyc.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.kyc.lead}
        </motion.p>

        <motion.ol className="inv-kyc__track" variants={staggerItem}>
          {steps.map((s, i) => (
            <li key={s.id} className={i <= step ? 'is-active' : undefined}>
              <span>{i + 1}</span>
              {s.title}
            </li>
          ))}
        </motion.ol>

        <AnimatePresence mode="wait">
          <motion.article
            key={current.id}
            className="inv-kyc__panel"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.45 }}
          >
            <h2>{current.title}</h2>
            <p>{current.body}</p>
            {current.id === 'identity' ? (
              <dl className="inv-kyc__review">
                <div>
                  <dt>Name</dt>
                  <dd>{session.profile.fullName}</dd>
                </div>
                <div>
                  <dt>Residency</dt>
                  <dd>{session.profile.residency || '—'}</dd>
                </div>
              </dl>
            ) : null}
            {current.id === 'document' ? (
              <div className="inv-kyc__upload" aria-hidden>
                <span>Passport / ID</span>
                <em>Illustrative upload zone</em>
              </div>
            ) : null}
            {current.id === 'address' ? (
              <div className="inv-kyc__upload" aria-hidden>
                <span>Proof of address</span>
                <em>Illustrative upload zone</em>
              </div>
            ) : null}
            {current.id === 'review' ? (
              <dl className="inv-kyc__review">
                <div>
                  <dt>Investor</dt>
                  <dd>{session.profile.fullName}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{session.profile.email}</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>{session.profile.investorType.replace('-', ' ')}</dd>
                </div>
              </dl>
            ) : null}
          </motion.article>
        </AnimatePresence>

        <div className="inv-actions">
          {step > 0 ? (
            <button type="button" className="inv-btn inv-btn--ghost" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          ) : null}
          <button type="button" className="inv-btn inv-btn--gold" onClick={next}>
            {isLast ? 'Complete verification' : 'Continue'}
          </button>
        </div>
      </motion.div>
    </InvestorShell>
  )
}

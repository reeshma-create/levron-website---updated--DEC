import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { fadeUp, staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'

export function InvestorIdReveal() {
  const navigate = useNavigate()
  const { session, issueInvestorId } = useInvestor()
  const [revealed, setRevealed] = useState(Boolean(session.investorId))
  const [id, setId] = useState(session.investorId ?? '')

  useEffect(() => {
    if (!session.kycComplete) {
      navigate('/investor/kyc', { replace: true })
      return
    }
    if (session.interested.length === 0) {
      navigate('/investor/opportunities', { replace: true })
    }
  }, [session.kycComplete, session.interested.length, navigate])

  useEffect(() => {
    if (session.investorId) {
      setId(session.investorId)
      setRevealed(true)
      return
    }
    if (session.interested.length > 0) {
      const t = window.setTimeout(() => {
        const newId = issueInvestorId()
        setId(newId)
        setRevealed(true)
      }, 600)
      return () => window.clearTimeout(t)
    }
  }, [session.investorId, session.interested.length, issueInvestorId])

  return (
    <InvestorShell>
      <motion.div
        className="inv-id"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.investorId.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.investorId.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.investorId.lead}
        </motion.p>

        <motion.div className="inv-id__card" variants={fadeUp}>
          <div className={`inv-id__reveal${revealed ? ' is-revealed' : ''}`}>
            <span className="inv-id__label">Investor ID</span>
            <motion.strong
              key={id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              {id || 'LG-····-····'}
            </motion.strong>
          </div>
          <p className="inv-note">Preview identifier, not a live account number.</p>
        </motion.div>

        <motion.div className="inv-actions" variants={staggerItem}>
          <button
            type="button"
            className="inv-btn inv-btn--gold"
            disabled={!revealed}
            onClick={() => navigate('/investor/dashboard')}
          >
            {investorPortal.investorId.cta}
          </button>
        </motion.div>
      </motion.div>
    </InvestorShell>
  )
}

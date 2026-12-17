import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorOpportunities, investorPortal } from '@/content/investorPortal'
import { staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'

export function InvestorOpportunities() {
  const navigate = useNavigate()
  const { session, toggleInterest } = useInvestor()

  useEffect(() => {
    if (!session.kycComplete) navigate('/investor/kyc', { replace: true })
  }, [session.kycComplete, navigate])

  const canContinue = session.interested.length > 0

  return (
    <InvestorShell>
      <motion.div
        className="inv-opps"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.opportunities.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title inv-title--sm" variants={staggerItem}>
          {investorPortal.opportunities.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.opportunities.lead}
        </motion.p>

        <motion.div className="inv-opps__grid" variants={staggerItem}>
          {investorOpportunities.map((opp, i) => {
            const selected = session.interested.includes(opp.id)
            return (
              <motion.article
                key={opp.id}
                className={`inv-opp-card inv-opp-card--${opp.accent}${selected ? ' is-selected' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.55 }}
              >
                <header>
                  <span className="inv-opp-card__theme">{opp.theme}</span>
                  <h3>{opp.title}</h3>
                </header>
                <p>{opp.summary}</p>
                <dl>
                  <div>
                    <dt>Horizon</dt>
                    <dd>{opp.horizon}</dd>
                  </div>
                  <div>
                    <dt>Focus</dt>
                    <dd>{opp.focus}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className={`inv-btn inv-btn--card${selected ? ' is-active' : ''}`}
                  onClick={() => toggleInterest(opp.id)}
                >
                  {selected ? 'Interest noted' : investorPortal.opportunities.cta}
                </button>
              </motion.article>
            )
          })}
        </motion.div>

        <motion.div className="inv-actions" variants={staggerItem}>
          <button
            type="button"
            className="inv-btn inv-btn--gold"
            disabled={!canContinue}
            onClick={() => navigate('/investor/id')}
          >
            {investorPortal.opportunities.continue}
          </button>
          {!canContinue ? (
            <p className="inv-note">Select at least one opportunity to continue.</p>
          ) : null}
        </motion.div>
      </motion.div>
    </InvestorShell>
  )
}

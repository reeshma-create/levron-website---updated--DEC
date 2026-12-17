import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { investorPortal } from '@/content/investorPortal'
import { fadeUp, staggerContainer, staggerItem } from '@/pages/investor/InvestorMotion'
import { InvestorShell } from '@/pages/investor/InvestorShell'
import { useInvestor } from '@/pages/investor/InvestorContext'
import { onboardingPath } from '@/pages/investor/useInvestorRoute'

export function InvestorLanding() {
  const { session } = useInvestor()
  const continuePath = session.investorId ? '/investor/dashboard' : onboardingPath(session)

  return (
    <InvestorShell showProgress={false}>
      <motion.div
        className="inv-landing"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.span className="inv-eyebrow" variants={staggerItem}>
          {investorPortal.landing.eyebrow}
        </motion.span>
        <motion.h1 className="inv-title" variants={staggerItem}>
          {investorPortal.landing.title}
        </motion.h1>
        <motion.p className="inv-lead" variants={staggerItem}>
          {investorPortal.landing.lead}
        </motion.p>

        <motion.div className="inv-landing__pillars" variants={staggerItem}>
          {investorPortal.landing.pillars.map((p) => (
            <article key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </motion.div>

        <motion.div className="inv-actions" variants={fadeUp}>
          <Link to={session.provider ? continuePath : '/investor/auth'} className="inv-btn inv-btn--gold">
            {session.investorId ? 'Open workspace' : investorPortal.landing.primaryCta}
          </Link>
          <Link to="/" className="inv-btn inv-btn--ghost">
            {investorPortal.landing.secondaryCta}
          </Link>
        </motion.div>
      </motion.div>
    </InvestorShell>
  )
}

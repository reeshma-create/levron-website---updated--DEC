import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { AuthProviderId } from '@/content/investorPortal'
import { InvestorProvider } from '@/pages/investor/InvestorContext'
import { InvestorLanding } from '@/pages/investor/InvestorLanding'
import { InvestorAuth, InvestorAuthCallback } from '@/pages/investor/InvestorAuth'
import { InvestorEmail } from '@/pages/investor/InvestorEmail'
import { InvestorRegister } from '@/pages/investor/InvestorRegister'
import { InvestorKyc } from '@/pages/investor/InvestorKyc'
import { InvestorOpportunities } from '@/pages/investor/InvestorOpportunities'
import { InvestorIdReveal } from '@/pages/investor/InvestorIdReveal'
import { InvestorDashboard } from '@/pages/investor/InvestorDashboard'
import { pageTransition, pageVariants } from '@/pages/investor/InvestorMotion'
import { useInvestor } from '@/pages/investor/InvestorContext'
import '@/styles/investor-portal.css'

const SSO_PROVIDERS = new Set<AuthProviderId>(['google', 'apple', 'microsoft'])

function AnimatedOutlet({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="inv-route"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={pageTransition}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

function InvestorAuthProviderRoute() {
  const { provider } = useParams<{ provider: string }>()
  const { setProvider } = useInvestor()

  useEffect(() => {
    if (provider && SSO_PROVIDERS.has(provider as AuthProviderId)) {
      setProvider(provider as AuthProviderId)
    }
  }, [provider, setProvider])

  if (!provider || provider === 'email') {
    return <Navigate to="/investor/auth/email" replace />
  }

  if (!SSO_PROVIDERS.has(provider as AuthProviderId)) {
    return <Navigate to="/investor/auth" replace />
  }

  return (
    <InvestorAuthCallback provider={provider as Exclude<AuthProviderId, 'email'>} />
  )
}

function InvestorRoutes() {
  const location = useLocation()

  return (
    <AnimatedOutlet>
      <Routes location={location}>
        <Route index element={<InvestorLanding />} />
        <Route path="auth" element={<InvestorAuth />} />
        <Route path="auth/email" element={<InvestorEmail />} />
        <Route path="auth/:provider" element={<InvestorAuthProviderRoute />} />
        <Route path="register" element={<InvestorRegister />} />
        <Route path="kyc" element={<InvestorKyc />} />
        <Route path="opportunities" element={<InvestorOpportunities />} />
        <Route path="id" element={<InvestorIdReveal />} />
        <Route path="dashboard" element={<InvestorDashboard />} />
        <Route path="*" element={<Navigate to="/investor" replace />} />
      </Routes>
    </AnimatedOutlet>
  )
}

export function InvestorApp() {
  return (
    <InvestorProvider>
      <div className="inv-app">
        <InvestorRoutes />
      </div>
    </InvestorProvider>
  )
}

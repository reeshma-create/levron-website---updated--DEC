import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthProviderId, OpportunityId } from '@/content/investorPortal'

export type InvestorProfile = {
  fullName: string
  email: string
  residency: string
  investorType: 'individual' | 'family-office' | 'institution'
}

export type InvestorSession = {
  provider: AuthProviderId | null
  profile: InvestorProfile
  kycComplete: boolean
  interested: OpportunityId[]
  investorId: string | null
}

type InvestorContextValue = {
  session: InvestorSession
  setProvider: (provider: AuthProviderId) => void
  updateProfile: (patch: Partial<InvestorProfile>) => void
  completeKyc: () => void
  toggleInterest: (id: OpportunityId) => void
  issueInvestorId: () => string
  reset: () => void
}

const defaultProfile: InvestorProfile = {
  fullName: '',
  email: '',
  residency: '',
  investorType: 'individual',
}

const defaultSession: InvestorSession = {
  provider: null,
  profile: defaultProfile,
  kycComplete: false,
  interested: [],
  investorId: null,
}

const InvestorContext = createContext<InvestorContextValue | null>(null)

function generateInvestorId() {
  const block = () =>
    Math.floor(1000 + Math.random() * 9000)
      .toString()
      .slice(0, 4)
  return `LG-${block()}-${block()}`
}

export function InvestorProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<InvestorSession>(defaultSession)

  const setProvider = useCallback((provider: AuthProviderId) => {
    setSession((s) => ({ ...s, provider }))
  }, [])

  const updateProfile = useCallback((patch: Partial<InvestorProfile>) => {
    setSession((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
  }, [])

  const completeKyc = useCallback(() => {
    setSession((s) => ({ ...s, kycComplete: true }))
  }, [])

  const toggleInterest = useCallback((id: OpportunityId) => {
    setSession((s) => {
      const has = s.interested.includes(id)
      return {
        ...s,
        interested: has ? s.interested.filter((x) => x !== id) : [...s.interested, id],
      }
    })
  }, [])

  const issueInvestorId = useCallback(() => {
    const id = generateInvestorId()
    setSession((s) => ({ ...s, investorId: id }))
    return id
  }, [])

  const reset = useCallback(() => setSession(defaultSession), [])

  const value = useMemo(
    () => ({
      session,
      setProvider,
      updateProfile,
      completeKyc,
      toggleInterest,
      issueInvestorId,
      reset,
    }),
    [session, setProvider, updateProfile, completeKyc, toggleInterest, issueInvestorId, reset],
  )

  return <InvestorContext.Provider value={value}>{children}</InvestorContext.Provider>
}

export function useInvestor() {
  const ctx = useContext(InvestorContext)
  if (!ctx) throw new Error('useInvestor must be used within InvestorProvider')
  return ctx
}

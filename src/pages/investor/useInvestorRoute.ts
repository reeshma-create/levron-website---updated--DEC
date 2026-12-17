import type { InvestorSession } from '@/pages/investor/InvestorContext'

/** Next onboarding step for incomplete sessions. */
export function onboardingPath(session: InvestorSession): string {
  if (session.investorId) return '/investor/dashboard'
  if (!session.provider) return '/investor'
  if (!session.profile.fullName || !session.profile.email) return '/investor/register'
  if (!session.kycComplete) return '/investor/kyc'
  if (session.interested.length === 0) return '/investor/opportunities'
  return '/investor/id'
}

export function profileComplete(session: InvestorSession) {
  return Boolean(session.profile.fullName && session.profile.email && session.profile.residency)
}

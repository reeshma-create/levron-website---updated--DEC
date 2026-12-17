/**
 * Illustrative demo data for the investor dashboard preview.
 * Fictional persona — not live performance, holdings, or Levron AUM.
 */

import type { OpportunityId } from '@/content/investorPortal'

export const jackDemo = {
  investorName: 'Jack',
  investorId: 'LG-4821-7390',
  disclaimer: 'Illustrative demo, not live performance or account data.',
  investedSince: 'Feb 2025',
  horizonMonths: 18,

  portfolio: {
    initialInvestment: 500_000,
    totalContributed: 500_000,
    currentValue: 598_200,
    gainAmount: 98_200,
    gainPercent: 19.64,
    currency: 'INR' as const,
  },

  allocation: [
    {
      opportunityId: 'sebi-aif' as OpportunityId,
      title: 'SEBI Approved AIF',
      weight: 45,
      value: 269_190,
      accent: 'gold' as const,
    },
    {
      opportunityId: 'rera-projects' as OpportunityId,
      title: 'RERA Approved Projects',
      weight: 35,
      value: 209_370,
      accent: 'emerald' as const,
    },
    {
      opportunityId: 'asset backed' as OpportunityId,
      title: 'Asset Backed Mandates',
      weight: 20,
      value: 119_640,
      accent: 'cream' as const,
    },
  ],

  /** Monthly portfolio value — illustrative growth curve */
  performanceTimeline: [
    { label: 'Feb \'25', value: 500_000 },
    { label: 'Apr', value: 518_400 },
    { label: 'Jun', value: 531_200 },
    { label: 'Aug', value: 542_800 },
    { label: 'Oct', value: 551_600 },
    { label: 'Dec', value: 563_100 },
    { label: 'Feb \'26', value: 576_400 },
    { label: 'Apr', value: 584_900 },
    { label: 'Jun', value: 592_300 },
    { label: 'Aug \'26', value: 598_200 },
  ],

  documents: [
    {
      id: 'stmt-q2-26',
      title: 'Quarterly Statement, Q2 2026',
      type: 'Statement',
      date: '15 Jul 2026',
      status: 'Available',
    },
    {
      id: 'kyc-confirm',
      title: 'KYC Confirmation Letter',
      type: 'Compliance',
      date: '3 Feb 2025',
      status: 'Verified',
    },
    {
      id: 'sub-note',
      title: 'Subscription Note, SEBI Approved AIF',
      type: 'Legal',
      date: '1 Feb 2025',
      status: 'Signed',
    },
    {
      id: 'side-letter',
      title: 'Side Letter, Fee Schedule',
      type: 'Legal',
      date: '1 Feb 2025',
      status: 'Illustrative',
    },
  ],

  transactions: [
    {
      id: 'tx-initial',
      date: '1 Feb 2025',
      label: 'Initial subscription',
      detail: 'SEBI AIF · RERA Projects · Asset Backed',
      amount: 500_000,
      direction: 'in' as const,
    },
    {
      id: 'tx-reinvest',
      date: '12 Aug 2025',
      label: 'Distribution reinvestment',
      detail: 'Illustrative quarterly allocation',
      amount: 12_400,
      direction: 'in' as const,
    },
    {
      id: 'tx-fee',
      date: '3 Feb 2026',
      label: 'Annual stewardship fee',
      detail: 'Illustrative debit, demo only',
      amount: 4_200,
      direction: 'out' as const,
    },
    {
      id: 'tx-valuation',
      date: '1 Aug 2026',
      label: 'Portfolio valuation update',
      detail: 'Mark to model, illustrative',
      amount: 598_200,
      direction: 'neutral' as const,
    },
  ],

  reports: [
    {
      id: 'rpt-q1-26',
      title: 'Q1 2026 Partner Letter',
      period: 'Jan to Mar 2026',
      summary: 'Stewardship narrative and mandate outlook, illustrative.',
      tag: 'Quarterly',
    },
    {
      id: 'rpt-annual-25',
      title: 'Annual Stewardship Report 2025',
      period: 'Full year 2025',
      summary: 'Year in review for long horizon partners, demo document.',
      tag: 'Annual',
    },
    {
      id: 'rpt-q4-25',
      title: 'Q4 2025 Quarterly Summary',
      period: 'Oct to Dec 2025',
      summary: 'Allocation snapshot and governance highlights, preview.',
      tag: 'Quarterly',
    },
  ],

  announcements: [
    {
      id: 'ann-welcome',
      date: 'Today',
      title: 'Welcome to your subscriber workspace',
      body: 'This is a design preview of the Levron Private partner experience. All figures are illustrative.',
      accent: 'gold' as const,
    },
    {
      id: 'ann-difc',
      date: 'This week',
      title: 'DIFC desk hours, partner access',
      body: 'Our DIFC relationship desk has updated concierge hours for scheduled partner calls.',
      accent: 'emerald' as const,
    },
    {
      id: 'ann-mandate',
      date: 'Aug 2026',
      title: 'New mandate preview: Cross Border Access',
      body: 'An illustrative DIFC structuring dialogue for subscribers. Express interest during onboarding.',
      accent: 'cream' as const,
    },
  ],
} as const

/** Format amount in Indian numbering style (₹5,00,000) */
export function formatInr(amount: number, opts?: { compact?: boolean }): string {
  if (opts?.compact && amount >= 100_000) {
    const lakhs = amount / 100_000
    const rounded = Math.round(lakhs * 10) / 10
    return `₹${rounded}L`
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatInrSigned(amount: number, direction: 'in' | 'out' | 'neutral'): string {
  if (direction === 'neutral') return formatInr(amount)
  const prefix = direction === 'in' ? '+' : '−'
  return `${prefix}${formatInr(amount)}`
}

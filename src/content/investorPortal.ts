/**
 * Investor Portal copy — product name/routes stay Investor Portal.
 * Marketing tone uses subscriber language where appropriate.
 * Do not invent AUM or performance claims.
 */

export const investorPortal = {
  brand: 'LEVRON PRIVATE',
  product: 'Investor Portal',
  tagline: 'Capital, Considered.',
  previewNote: 'Illustrative journey for design preview. Not live account access.',
  landing: {
    eyebrow: 'Private access',
    title: 'Your wealth journey, considered.',
    lead: 'A calm institutional space for long horizon subscribers, from secure access to curated opportunities and ongoing stewardship.',
    primaryCta: 'Begin portal access',
    secondaryCta: 'Return to Levron',
    pillars: [
      { title: 'Discretion', body: 'Access designed for privacy and clarity.' },
      { title: 'Stewardship', body: 'Governance and documentation, always visible.' },
      { title: 'Horizon', body: 'Opportunities framed for the long term.' },
    ],
  },
  auth: {
    eyebrow: 'Secure entry',
    title: 'Continue to Levron Private',
    lead: 'Choose how you would like to begin. Institutional SSO and email are supported.',
    providers: [
      { id: 'google', label: 'Continue with Google' },
      { id: 'apple', label: 'Continue with Apple' },
      { id: 'microsoft', label: 'Continue with Microsoft' },
      { id: 'email', label: 'Continue with Email' },
    ] as const,
    emailTitle: 'Sign in with email',
    emailLead: 'We will send a secure link pattern in production. This preview continues instantly.',
  },
  register: {
    eyebrow: 'Profile',
    title: 'Tell us who you are',
    lead: 'A few details so we can prepare your subscriber workspace.',
  },
  kyc: {
    eyebrow: 'Verification',
    title: 'Identity, considered',
    lead: 'A guided KYC sequence. In production this connects to regulated verification partners.',
    steps: [
      { id: 'identity', title: 'Identity', body: 'Legal name and residency confirmation.' },
      { id: 'document', title: 'Document', body: 'Passport or national ID (illustrative).' },
      { id: 'address', title: 'Address', body: 'Proof of address for compliance.' },
      { id: 'review', title: 'Review', body: 'Confirm details before continuing.' },
    ],
  },
  opportunities: {
    eyebrow: 'Before your workspace',
    title: 'Opportunities worth considering',
    lead: 'Explore illustrative mandates aligned with long term partnership. Select any that interest you, then receive your Investor ID.',
    cta: 'Express interest',
    continue: 'Continue to Investor ID',
  },
  investorId: {
    eyebrow: 'Welcome',
    title: 'Your Investor ID',
    lead: 'This identifier represents your private relationship with Levron. Keep it secure.',
    cta: 'Enter your workspace',
  },
  dashboard: {
    eyebrow: 'Workspace',
    title: 'Subscriber dashboard',
    lead: 'A composed view of stewardship, not a trading terminal.',
    backCta: 'Back to Investor ID',
    exitPortalCta: 'Exit portal',
    tabs: [
      { id: 'portfolio', label: 'Portfolio' },
      { id: 'performance', label: 'Performance' },
      { id: 'documents', label: 'Documents' },
      { id: 'transactions', label: 'Transactions' },
      { id: 'reports', label: 'Reports' },
      { id: 'announcements', label: 'Announcements' },
    ] as const,
  },
} as const

export const investorOpportunities = [
  {
    id: 'sebi-aif',
    theme: 'Regulated',
    title: 'SEBI Approved AIF',
    summary: 'Access to SEBI approved Alternative Investment Fund structures with institutional process.',
    horizon: 'Multiyear',
    focus: 'Regulated AIF',
    accent: 'gold',
  },
  {
    id: 'rera-projects',
    theme: 'Real assets',
    title: 'RERA Approved Projects',
    summary: 'Real estate exposure through RERA approved projects, documented and jurisdiction aware.',
    horizon: 'Multiyear',
    focus: 'RERA projects',
    accent: 'emerald',
  },
  {
    id: 'asset-backed',
    theme: 'Stewardship',
    title: 'Asset Backed Mandates',
    summary: 'Structured, asset backed opportunities screened for durability and capital protection.',
    horizon: 'Multiyear',
    focus: 'Capital protection',
    accent: 'cream',
  },
  {
    id: 'cross-border',
    theme: 'Partnership',
    title: 'Cross Border Access',
    summary: 'Subscriber dialogue and structuring from our DIFC headquarters.',
    horizon: 'Ongoing',
    focus: 'DIFC structuring',
    accent: 'gold',
  },
] as const

export type AuthProviderId = (typeof investorPortal.auth.providers)[number]['id']
export type OpportunityId = (typeof investorOpportunities)[number]['id']
export type DashboardTabId = (typeof investorPortal.dashboard.tabs)[number]['id']

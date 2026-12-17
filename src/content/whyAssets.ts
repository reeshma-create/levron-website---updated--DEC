/** Why Real Estate — structured access vs traditional ownership. */
export const whyAssets = {
  id: 'why-real-estate',
  label: 'WHY REAL ESTATE',
  title: "You Don't Have to Buy a Building to Invest in One.",
  intro:
    'Real estate is a tangible asset class with long term relevance, but direct property ownership can require significant capital, time and administration.',
  traditional: {
    title: 'THE TRADITIONAL WAY',
    chip: 'Ownership burden',
    lead: 'Direct property ownership can involve:',
    whyLabel: 'What it involves',
    points: [
      'Large upfront capital',
      'Registration and documentation',
      'Legal and due diligence work',
      'Property management',
      'Maintenance and operational responsibilities',
    ] as const,
  },
  levron: {
    title: 'THE LEVRON APPROACH',
    chip: 'Structured access',
    lead: 'Structured access to selected real estate opportunities without the complexity of owning and managing the property directly.',
    whyLabel: 'Why it matters',
    points: [
      'Asset backed exposure',
      'Access to selected projects',
      'Structured investment approach',
      'Professional project selection',
      'Reduced administrative burden',
      'Diversified exposure across selected opportunities',
    ] as const,
  },
  asAsset: {
    title: 'REAL ESTATE AS AN ASSET',
    body: 'Real estate can provide exposure to tangible assets while supporting long term asset building.',
    focus:
      'LEVRON focuses on selected residential opportunities, particularly in high growth urban markets, where strong demand, location and project fundamentals support the investment thesis.',
  },
  different: {
    title: 'WHAT MAKES IT DIFFERENT?',
    body: 'You are not buying an apartment. You are accessing a structured investment opportunity linked to selected real estate assets.',
  },
  cta: 'Explore Our Products',
  ctaTarget: 'levron-products',
} as const

/** @deprecated Prefer whyAssets.id (`why-real-estate`). Kept for older anchors. */
export const whyAssetsLegacyId = 'why-assets' as const

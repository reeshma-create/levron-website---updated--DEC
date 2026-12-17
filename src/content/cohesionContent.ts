/** Cohesion island — hero, services, stack, pricing (LEVRON content). */
export const cohesionContent = {
  hero: {
    greeting: 'Why',
    name: 'LEVRON',
    marquee: ['WHY', 'LEVRON'],
    rotatingPhrases: [
      'DIFC Institutional Anchor',
      'Cross Border Approach',
      'Asset Backed Where Applicable',
      'Disciplined Selection',
      'Transparent Process',
    ],
    proof: {
      label: 'Dubai based cross border investment company',
      badges: ['DIFC', 'Cross border', 'Structured'],
    },
    cta: { label: 'Explore Opportunity', href: '#levron-products' },
  },
  pricing: {
    id: 'levron-pricing',
    label: 'Product',
    title: 'Credit Linked Note',
    intro: 'Documented structured product for eligible subscribers.',
    plans: [
      {
        id: 'cln-plan',
        name: 'Credit Linked Note',
        price: '$50,000',
        period: 'per certificate · min 10*',
        tagline: 'Structured private credit exposure through Levron Global Investment Limited.',
        features: [
          'Private placement, not listed',
          'Coupon currently TBD*',
          'Quarterly payments where applicable*',
          'Credit, counterparty & liquidity risk',
        ],
        cta: 'View Fact Sheet',
        href: '#credit-linked-note',
        featured: true,
      },
    ],
    custom: {
      title: 'Need more detail?',
      body: 'Request the official fact sheet or subscriber information.',
      cta: 'Request Information',
      href: '#contact',
    },
    disclaimer:
      'Information only. Not an offer. Structured products carry credit, counterparty and liquidity risk, including potential loss of principal. Indicative terms (*) subject to final offering documents.',
  },
} as const

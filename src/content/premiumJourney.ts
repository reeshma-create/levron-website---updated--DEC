/** Premium journey — LEVRON content, Bima interaction patterns. */
export const premiumJourney = {
  products: {
    id: 'levron-products',
    tag: 'PRODUCTS',
    title: 'LEVRON Products',
    intro:
      'LEVRON offers structured access to selected opportunities, with clear terms and product information.',
    cln: {
      id: 'credit-linked-note',
      name: 'Credit Linked Note',
      brand: 'LEVRON CREDIT LINKED NOTE',
      description: 'A structured Credit Linked Note offering private credit exposure.',
      terms: [
        { label: 'Issue Price', value: '$50,000*' },
        { label: 'Coupon', value: 'TBD% p.a.*' },
        { label: 'Payment', value: 'Quarterly*' },
        { label: 'Settlement', value: 'USD' },
        { label: 'Product Type', value: 'Private Placement' },
        { label: 'Listing', value: 'Not listed' },
        { label: 'Minimum Trade Size', value: '10 certificates*' },
      ],
      disclaimer:
        '*Indicative terms only. Credit, counterparty and liquidity risk apply, including potential loss of principal. Subject to final offering documents.',
    },
  },
  whyLevron: {
    id: 'why-levron',
    tag: 'WHY LEVRON',
    title: 'Why LEVRON?',
    intro:
      'LEVRON combines cross border perspective, local market understanding and disciplined investment selection.',
    flowLabel: 'Scroll to explore',
    valuesTag: 'OUR APPROACH',
    hero: {
      marquee: ['WHY', 'LEVRON'],
      rotatingPhrases: [
        'Cross Border Perspective',
        'Local Market Understanding',
        'Disciplined Selection',
        'Structured Approach',
      ],
      proof: {
        label: 'DIFC headquartered investment company',
        badges: ['DIFC', 'Cross border', 'Structured'],
      },
      cta: 'Explore Opportunity',
      ctaTarget: 'why-levron-values',
    },
    values: [
      {
        id: 'early-access',
        index: '01',
        title: 'Early Access',
        description: 'Identify selected opportunities before broad market availability.',
        highlight: 'Early stage',
      },
      {
        id: 'selection',
        index: '02',
        title: 'Professional Selection',
        description:
          'Evaluate developer credibility, project fundamentals, legal standing and exit viability.',
        highlight: 'Due diligence',
      },
      {
        id: 'structure',
        index: '03',
        title: 'Structured Approach',
        description: 'Use defined investment structures and professional processes.',
        highlight: 'Structure',
      },
      {
        id: 'oversight',
        index: '04',
        title: 'Ongoing Oversight',
        description: 'Monitor investments and provide structured reporting.',
        highlight: 'Reporting',
      },
    ],
  },
  subscriberJourney: {
    id: 'subscriber-journey',
    tag: 'SUBSCRIBER JOURNEY',
    title: 'From first conversation to partnership.',
    intro: 'A clear path for eligible subscribers, with no complexity, no noise.',
    cta: 'Request Information',
    steps: [
      { id: 'discover', index: '01', title: 'Discover', note: 'Review opportunity & fit.' },
      { id: 'brief', index: '02', title: 'Brief', note: 'Introductory dialogue.' },
      { id: 'diligence', index: '03', title: 'Due Diligence', note: 'Fact sheet & documents.' },
      { id: 'allocate', index: '04', title: 'Subscribe', note: 'Eligible onboarding only.' },
      { id: 'report', index: '05', title: 'Report', note: 'Ongoing transparency.' },
      { id: 'partner', index: '06', title: 'Partner', note: 'Long-horizon relationship.' },
    ],
  },
} as const

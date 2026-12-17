/** Why Indian Real Estate — bridge between Growth and asset thesis. */
export const indiaRealEstateGrowth = {
  id: 'india-real-estate',
  label: 'Why Indian Real Estate',
  tag: 'WHY INDIA',
  title: 'Why Indian Real Estate?',
  subtitle:
    "India's urbanisation, expanding cities and sustained housing demand create opportunities across selected real estate corridors.",
  intro:
    "India's urbanisation, expanding cities and sustained housing demand create opportunities across selected real estate corridors.",
  transitionLabel: 'Why Indian Real Estate?',
  cards: [
    {
      id: 'cities',
      index: '01',
      stat: 'BLR · HYD',
      statLabel: 'High growth corridors',
      title: 'High Growth Cities',
      body: 'Bengaluru and Hyderabad represent important urban growth corridors.',
      tone: 'emerald',
    },
    {
      id: 'demand',
      index: '02',
      stat: 'Urban',
      statLabel: 'Population movement',
      title: 'Urban Demand',
      body: 'Population movement, employment and infrastructure continue to support housing demand.',
      tone: 'gold',
    },
    {
      id: 'early',
      index: '03',
      stat: 'Early',
      statLabel: 'Stage selection',
      title: 'Early Stage Opportunities',
      body: 'LEVRON focuses on identifying selected opportunities at an early stage.',
      tone: 'forest',
    },
    {
      id: 'selection',
      index: '04',
      stat: 'Screen',
      statLabel: 'Before presentation',
      title: 'Professional Selection',
      body: 'Opportunities are evaluated before being presented.',
      tone: 'charcoal',
    },
  ] as const,
  points: [
    {
      id: 'cities',
      label: 'High Growth Cities',
      line: 'Bengaluru and Hyderabad',
    },
    {
      id: 'demand',
      label: 'Urban Demand',
      line: 'Population movement and employment',
    },
    {
      id: 'early',
      label: 'Early Stage Opportunities',
      line: 'Selected opportunities at an early stage',
    },
    {
      id: 'selection',
      label: 'Professional Selection',
      line: 'Evaluated before being presented',
    },
  ] as const,
  dock: {
    pill: "India's urbanisation and expanding cities create opportunities across selected real estate corridors.",
    chips: [
      { id: 'residential', label: 'Residential', target: 'contact' },
      { id: 'commercial', label: 'Commercial', target: 'contact' },
    ] as const,
    cta: 'Contact LEVRON',
    ctaTarget: 'contact',
  },
} as const

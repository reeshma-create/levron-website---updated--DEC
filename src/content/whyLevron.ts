/** Why LEVRON — Cohesion template content (hero + services slides). */
export const whyLevron = {
  id: 'why-levron',
  label: 'Why LEVRON',
  title: 'Why LEVRON',
  hero: {
    greeting: 'Why',
    name: 'LEVRON',
    backdropWord: 'LEVRON',
    rotatingWords: [
      'DIFC Anchored',
      'Cross Border',
      'Asset Backed',
      'Disciplined Selection',
      'Transparent Process',
    ],
    proof: {
      label: 'Dubai based cross border investment company',
      badges: ['DIFC', 'Cross border', 'Structured'],
    },
    cta: {
      label: 'Explore Opportunity',
      href: '#levron-products',
    },
  },
  services: {
    label: 'Approach',
    title: ['Structured access.', 'Built for subscribers.'],
    intro: 'How LEVRON structures eligible subscriber pathways.',
    flowLabel: 'Keep scrolling',
  },
  ticker: [
    'DIFC',
    'Cross border',
    'Asset backed',
    'Disciplined selection',
    'Professional structure',
    'Transparency',
  ],
  slides: [
    {
      id: 'structure',
      index: '01',
      topic: 'Structure',
      headline: 'Documented. Professional. USD settled where applicable.',
      highlights: [
        { kicker: 'Base', label: 'DIFC headquarters' },
        { kicker: 'Product', label: 'Credit Linked Note' },
        { kicker: 'Process', label: 'Fact sheet led' },
        { kicker: 'Risk', label: 'Credit & liquidity disclosed' },
      ],
    },
    {
      id: 'strategy',
      index: '02',
      topic: 'Markets',
      headline: 'India as a growth corridor, not our only lens.',
      highlights: [
        { kicker: 'Markets', label: 'Dubai · Abu Dhabi · Bangalore · Hyderabad' },
        { kicker: 'Segment', label: 'Selected real estate themes' },
        { kicker: 'Entry', label: 'Disciplined screening' },
        { kicker: 'Scope', label: 'Cross border from DIFC' },
      ],
    },
    {
      id: 'value',
      index: '03',
      topic: 'Access',
      headline: 'Exposure without property sales.',
      highlights: [
        { kicker: 'Access', label: 'Structured subscriber pathways' },
        { kicker: 'Simplicity', label: 'No direct unit ownership' },
        { kicker: 'Clarity', label: 'Official documents first' },
      ],
    },
  ],
} as const

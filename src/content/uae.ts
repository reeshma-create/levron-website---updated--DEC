/**
 * UAE market section. Figures are dated: review them, and the source links,
 * before each release. Checked December 2026.
 */
export const uae = {
  id: 'uae-advantage',
  eyebrow: 'DIFC · Dubai · Abu Dhabi',
  title: 'The UAE Advantage',
  lead: 'LEVRON is headquartered in the Dubai International Financial Centre. This is what draws international investors to the Emirates, and what to weigh before you decide.',
  statsTitle: ['The Emirates,', 'in numbers.'],
  stats: [
    {
      value: '0%',
      label: 'Personal income tax',
    },
    {
      value: '9th',
      label: 'Global investment ranking',
      note: 'FDI destination, 2025. UNCTAD.',
    },
    {
      value: 'AED 252bn',
      label: 'Dubai real estate transactions',
    },
  ],
  markets: [
    {
      name: 'Dubai',
      theme: 'Global trade and property hub',
      value: 'AED 252bn',
      caption: 'Q1 2026 transactions, up 31% year on year',
      points: [
        'Registered property ownership',
        'Escrow on applicable off-plan projects',
        'Foreign ownership in designated freehold areas',
      ],
      note: 'Depends on the property and structure. Capital remains at risk.',
    },
    {
      name: 'Abu Dhabi',
      theme: 'Capital and institutional finance',
      value: '50%',
      caption: 'Year on year growth in assets under management at ADGM, Q3 2026',
      points: [
        'ADGM, an international financial centre with a common law framework',
        '199 asset and fund managers overseeing 301 funds',
        'Seat of the UAE’s federal government',
      ],
    },
    {
      name: 'UAE Market',
      theme: 'One economy, seven emirates',
      value: '7.3%',
      caption: 'IMF projection for real GDP growth in 2027',
      points: [
        'IMF projects 0.2% for 2026, a year disrupted by regional conflict',
        'No income tax on individuals; VAT at 5%',
        'Corporate tax applies to business profits',
      ],
    },
  ],
  returns: {
    kicker: 'Your capital.',
    title: 'In LEVRON’s hands.',
    lead: 'Place it with LEVRON. We structure the capital, keep it inside that structure, and stay with it from the first paper to the last report.',
    points: [
      {
        name: 'Legal ownership',
        body: 'LEVRON ties your capital to Dubai’s registered ownership, so the property behind the structure is recognised and on record.',
      },
      {
        name: 'Buyer safeguards',
        body: 'On qualifying off-plan projects, LEVRON uses the applicable escrow, so the funds for that project sit in the required account.',
      },
      {
        name: 'Documentation',
        body: 'LEVRON keeps the ownership and title record with you, so it can be checked with the relevant authorities.',
      },
      {
        name: 'Ongoing oversight',
        body: 'LEVRON watches it through its life and reports back to you, on the terms of the product you hold.',
      },
    ],
    dld: {
      name: 'Dubai Land Department',
      lines: [
        'Registers property in Dubai.',
        'Title deeds can be verified with the Department.',
        'Applicable off-plan projects use an escrow framework.',
      ],
      note: 'These are Dubai property safeguards. They do not guarantee a LEVRON investment.',
      href: 'https://dubailand.gov.ae/en/',
      link: 'dubailand.gov.ae',
    },
    close: 'Structured with LEVRON. The papers, the escrow where it applies, and the reporting stay with us.',
  },
  cta: 'Speak with the LEVRON team',
  disclaimer:
    'General market information as of December 2026. Not advice, an offer or a solicitation, and not a description of the LEVRON products above. Past figures and forecasts are not guarantees; your capital is at risk.',
  sources: [
    { label: 'Dubai Land Department', href: 'https://dubailand.gov.ae/en/news-media/dubai-s-real-estate-transactions-surge-31-to-reach-aed-252-billion-in-q1-2026/' },
    { label: 'ADGM Q3 2026 release', href: 'https://www.morningstar.com/news/pr-newswire/20261207ln13872/adgm-extends-its-lead-as-the-regions-largest-international-financial-centre-by-active-licences-with-strong-q3-2026-growth' },
    { label: 'IMF via The National', href: 'https://www.thenationalnews.com/business/economy/2026/11/18/uae-economy-projected-to-expand-02-in-2026-as-disruptions-ease-imf-says/' },
    { label: 'UNCTAD', href: 'https://unctad.org/system/files/official-document/wir2026_en.pdf' },
    { label: 'u.ae: taxation', href: 'https://u.ae/en/information-and-services/finance-and-investment/taxation' },
    { label: 'u.ae: Golden Visa', href: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa' },
    { label: 'Cavendish Maxwell', href: 'https://cavendishmaxwell.com/resources/uploads/2026/10/Dubai-Residential-Market-Performance-Q3-2026.pdf' },
  ],
} as const

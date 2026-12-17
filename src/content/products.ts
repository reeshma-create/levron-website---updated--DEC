/** Document paths for official product materials. */
export const productDocuments = {
  aifFactSheet: '/documents/levron-aif-fact-sheet.pdf',
  /** @deprecated Use aifFactSheet */
  amcFactSheet: '/documents/levron-aif-fact-sheet.pdf',
  clnTermsheet: '/documents/levron-cln-termsheet.pdf',
} as const

/** LEVRON investment products — CLN first, then AIF. */
export const products = {
  id: 'levron-products',
  label: 'PRODUCTS',
  title: 'LEVRON Products',
  intro:
    'LEVRON offers structured access to selected opportunities, with clear terms and product information.',
  marquee: ['LEVRON’S', 'PRODUCTS'] as const,
 /** Related sections beneath the product list, in page order. */
 chapters: [
 {
 id: 'why-india',
 index: '01',
 label: 'Why India, Why Now',
 note: 'The market these products invest into.',
 },
 {
 id: 'why-real-estate',
 index: '02',
 label: 'Why Real Estate',
 note: 'Structured access instead of direct ownership.',
 },
 ] as const,
  solutions: [
    {
      id: 'credit-linked-note',
      featured: true,
      title: 'Credit Linked Note',
      body: 'A structured Credit Linked Note offering private credit exposure.',
      meta: 'Structured Investment Product · Private Placement',
      media: {
        kicker: 'Structured credit',
        caption: 'Private credit exposure',
        variant: 'credit',
      },
      facts: [
        'Private placement',
        'USD settlement currency',
        'Credit linked structure',
        'Coupon based product',
        'Not listed on an exchange',
        'Credit, counterparty and liquidity risk, including potential loss of principal',
      ],
      terms: [
        { label: 'Issue Price', value: '$50,000*' },
        { label: 'Coupon', value: 'TBD% p.a.*' },
        { label: 'Payment', value: 'Quarterly*' },
        { label: 'Settlement', value: 'USD' },
        { label: 'Product Type', value: 'Private Placement' },
        { label: 'Listing', value: 'Not listed' },
        { label: 'Minimum Trade Size', value: '10 certificates*' },
      ],
      cta: {
        label: 'View CLN Termsheet →',
        href: productDocuments.clnTermsheet,
      },
    },
    {
      id: 'aif',
      featured: false,
      title: 'AIF',
      body: 'Access to selected Indian real estate opportunities through an Alternative Investment Fund structure.',
      meta: 'Alternative Investment Fund · India focused real estate',
      media: {
        kicker: 'India real estate',
        caption: 'Selected urban opportunities',
        variant: 'real-estate',
      },
      facts: [
        'India focused real estate',
        'Tier 1 and Tier 2 cities',
        'Structured investment approach',
        'Quarterly interest distribution as described in the approved material',
        'USD denominated vehicle',
        'Currency hedging as described in the approved material',
      ],
      cta: {
        label: 'View AIF Fact Sheet →',
        href: productDocuments.aifFactSheet,
      },
    },
  ],
  disclaimer:
    'Information only. Not an offer or solicitation. Products carry relevant credit, counterparty, liquidity and other risks, including potential loss of principal. Indicative terms (*), coupon rates and final documentation are subject to management approval and the official fact sheet or termsheet. Past or illustrative figures are not guarantees.',
} as const

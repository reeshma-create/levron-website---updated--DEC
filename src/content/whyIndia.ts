/**
 * Local (UAE) and international (India) markets — city fundamentals, not GDP led.
 * The section keeps the `why-india` id so nav and anchors still resolve.
 */
export const whyIndia = {
  id: 'why-india',
  label: 'WHERE WE INVEST',
  title: 'Local & International Markets',
  intro:
    'Local opportunities in the UAE, where LEVRON is headquartered, alongside selected international exposure to India’s fastest growing cities.',
  cities: [
    {
      id: 'dubai',
      name: 'DUBAI',
      chip: 'Local · UAE',
      image: '/images/city_dubai.jpg',
      lead: 'Global trade and property hub.',
      body: 'Home of the DIFC, deep international demand and freehold areas open to foreign ownership.',
    },
    {
      id: 'abu-dhabi',
      name: 'ABU DHABI',
      chip: 'Local · UAE',
      image: '/images/city_abu_dhabi.jpg',
      lead: 'Capital and institutional finance.',
      body: 'ADGM’s common law financial centre and a growing base of asset and fund managers.',
    },
    {
      id: 'bangalore',
      name: 'BANGALORE',
      chip: 'International · India',
      image: '/images/city_bangalore.jpg',
      lead: 'Technology led growth.',
      body: 'Strong employment migration, infrastructure development and sustained housing demand.',
    },
    {
      id: 'hyderabad',
      name: 'HYDERABAD',
      chip: 'International · India',
      image: '/images/city_hyderabad.jpg',
      lead: 'A growing technology and business hub.',
      body: 'Strong urban expansion, infrastructure development and increasing residential demand.',
    },
  ] as const,
  whyMarkets: {
    title: 'WHY THESE MARKETS?',
    body: 'LEVRON pairs local UAE markets with selected international growth cities, where local knowledge, strong fundamentals and disciplined project selection create opportunities.',
    factorsLabel: 'Key factors',
    factors: [
      'Urbanisation and population growth',
      'Employment and migration',
      'Infrastructure development',
      'Housing demand',
      'Project fundamentals and location',
      'Early stage opportunity access',
    ] as const,
  },
  comparison: {
    title: 'MARKET COMPARISON',
    periodLabel: 'Market evidence reviewed through 2025',
    body: 'Dubai and Abu Dhabi as local markets, Bangalore and Hyderabad as international markets, compared on city level real estate growth drivers. GDP is not the main lens.',
    focusNote:
      'Focus stays on urbanisation, employment, infrastructure, housing demand and project fundamentals. Not GDP.',
    rows: [
      {
        id: 'dxb',
        market: 'Dubai',
        drivers: 'Global demand, DIFC, freehold ownership',
        stance: 'Local · UAE',
      },
      {
        id: 'auh',
        market: 'Abu Dhabi',
        drivers: 'ADGM, institutional capital, government seat',
        stance: 'Local · UAE',
      },
      {
        id: 'blr',
        market: 'Bangalore',
        drivers: 'Tech employment, migration, housing demand',
        stance: 'International · India',
      },
      {
        id: 'hyd',
        market: 'Hyderabad',
        drivers: 'Business hub growth, infra, residential demand',
        stance: 'International · India',
      },
      {
        id: 'other',
        market: 'Other major markets',
        drivers: 'Varied depth, screened case by case',
        stance: 'Selective only',
      },
    ] as const,
  },
  regulatory: {
    title: 'REGULATORY ACCESS',
    body: 'Investment exposure to Indian real estate is structured through the appropriate regulated investment framework, including SEBI registered AIF structures where applicable.',
  },
} as const

export const globalPresence = {
  id: 'outlook',
  label: 'Outlook',
  title: 'Capital without borders',
  line: 'Markets. Corridors. Long horizon opportunity.',
  hqNote: 'Headquarters · DIFC, Dubai',
  regions: [
    {
      id: 'na',
      label: 'North America',
      card: {
        title: 'Cross border Capital',
        body: 'Institutional dialogue across developed markets.',
      },
    },
    {
      id: 'eu',
      label: 'Europe',
      card: {
        title: 'Global Partnerships',
        body: 'Relationships shaped by governance.',
      },
    },
    {
      id: 'me',
      label: 'Middle East',
      card: {
        title: 'Strategic Hub',
        body: 'DIFC, our confirmed headquarters.',
      },
    },
    {
      id: 'in',
      label: 'India',
      card: {
        title: 'Growth Corridors',
        body: 'Selective themes watched by global capital.',
      },
    },
    {
      id: 'apac',
      label: 'Asia Pacific',
      card: {
        title: 'Market Intelligence',
        body: 'A patient reading of the region.',
      },
    },
  ],
  storyCards: [
    { title: 'Cross border Capital', body: 'Conversations across markets.' },
    { title: 'Global Partnerships', body: 'Relationships built to endure.' },
    { title: 'Investment Opportunities', body: 'Curated with discipline.' },
    { title: 'Market Intelligence', body: 'Clarity before commitment.' },
  ],
} as const

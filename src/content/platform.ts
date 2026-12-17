export const platform = {
  id: 'platform',
  label: 'Platform',
  title: 'Our Investment Platform',
  intro:
    'A structured platform connecting international capital with selected opportunities through disciplined investment processes.',
  modes: [
    {
      id: 'structuring',
      navLabel: 'Structuring',
      title: 'Investment Structuring',
      eyebrow: 'Defined',
      body: 'Defined structures designed around the relevant investment opportunity.',
      points: ['Opportunity led design', 'Documented structures', 'Clear roles'],
    },
    {
      id: 'diligence',
      navLabel: 'Diligence',
      title: 'Due Diligence',
      eyebrow: 'Rigorous',
      body: 'Financial, legal, operational and project level evaluation.',
      points: ['Financial review', 'Legal standing', 'Project fundamentals'],
    },
    {
      id: 'risk',
      navLabel: 'Risk',
      title: 'Risk Management',
      eyebrow: 'Disciplined',
      body: 'Defined review processes and ongoing monitoring.',
      points: ['Review processes', 'Ongoing monitoring', 'Defined escalation'],
    },
    {
      id: 'oversight',
      navLabel: 'Oversight',
      title: 'Portfolio Oversight',
      eyebrow: 'Structured',
      body: 'Structured monitoring and reporting throughout the investment lifecycle.',
      points: ['Lifecycle monitoring', 'Structured reporting', 'Subscriber dialogue'],
    },
  ],
  cta: { label: 'Contact LEVRON', href: '#contact' },
} as const

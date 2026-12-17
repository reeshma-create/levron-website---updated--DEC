import { site } from '@/content/site'

export const contact = {
  id: 'contact',
  label: 'Contact',
  title: 'Start a Conversation',
  body: 'Connect with LEVRON to learn more about our investment platform and current opportunities.',
  cta: 'Contact LEVRON',
  company: site.company,
  addressLines: [site.company, site.hq, 'Dubai', 'United Arab Emirates'],
  website: site.website,
  email: site.email,
} as const

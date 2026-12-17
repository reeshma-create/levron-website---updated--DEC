import { site } from '@/content/site'

export const footer = {
  company: site.company,
  tagline: site.tagline,
  blurb:
    'Levron Global Investments is a Dubai based cross border investment company headquartered in the Dubai International Financial Centre (DIFC), Dubai, UAE.',
  addressLines: [site.hq, site.city],
  copyright: '© Levron Global Investments. All Rights Reserved.',
  links: [
    { id: 'home', label: 'Home' },
    { id: 'growth', label: 'Growth' },
    { id: 'why-india', label: 'Why India' },
    { id: 'why-real-estate', label: 'Why Real Estate' },
    { id: 'why-levron', label: 'Why LEVRON' },
    { id: 'platform', label: 'Platform' },
    { id: 'levron-products', label: 'Products' },
    { id: 'leadership', label: 'Leadership' },
    { id: 'contact', label: 'Contact' },
  ],
} as const

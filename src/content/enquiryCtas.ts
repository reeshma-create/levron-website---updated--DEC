import type { EnquiryPreset } from '@/components/enquiry/EnquiryModal'

export const enquiryCtas = {
  hero: {
    source: 'hero',
    label: 'Request information',
    supportingText: 'Tell us what you are exploring and we will connect you with the right team.',
    modalTitle: 'Request information',
    modalDescription:
      'Share your objectives and our Dubai team will respond with the most relevant next step.',
    interest: 'General enquiry',
    message: 'I would like to learn more about LEVRON and its investment offering.',
  },
  whyIndia: {
    source: 'why-india',
    label: 'Request information',
    supportingText: 'Learn more about selected Indian real estate opportunities from our team.',
    modalTitle: 'India opportunities',
    modalDescription:
      'Share your mandate and the Indian markets or opportunity types you would like to explore.',
    interest: 'Strategic investments',
    message: 'I would like to discuss selected real estate investment opportunities in India.',
  },
  whyRealEstate: {
    source: 'why-real-estate',
    label: 'Request information',
    supportingText: 'Learn more about structured real estate access without direct property ownership.',
    modalTitle: 'Discuss structured real estate access',
    modalDescription:
      'Tell us about your objectives and the type of real estate exposure you are considering.',
    interest: 'Strategic investments',
    message: 'I would like to discuss structured access to selected real estate opportunities.',
  },
  whyLevron: {
    source: 'why-levron',
    label: 'Start a conversation',
    supportingText: 'See how our selection, structuring and oversight approach could support you.',
    modalTitle: 'Start a conversation with LEVRON',
    modalDescription:
      'Share your priorities and our team will direct your enquiry to the appropriate specialist.',
    interest: 'Strategic partnership',
    message: 'I would like to understand how LEVRON could support our investment objectives.',
  },
  platform: {
    source: 'platform',
    label: 'Open calculator',
    supportingText: 'Explore how an illustrative annual return could affect capital over time.',
    modalTitle: 'Illustrative Investment Growth',
    modalDescription:
      'Adjust amount and horizon to see an illustrative growth scenario. This is not a guarantee.',
    interest: 'Capital solutions',
    message: 'I would like to discuss LEVRON’s investment platform and capital solutions.',
  },
  calculator: {
    source: 'calculator',
    label: 'Discuss your investment objectives',
    supportingText: 'Move from an illustrative calculation to a conversation with our team.',
    modalTitle: 'Discuss your investment objectives',
    modalDescription:
      'Share your mandate and objectives. Calculator outputs are illustrative and not an offer.',
    interest: 'Strategic investments',
    message: 'I would like to discuss my investment objectives and relevant LEVRON opportunities.',
  },
  leadership: {
    source: 'leadership',
    label: 'Connect with our team',
    supportingText: 'Reach out to LEVRON’s team to start a conversation.',
    modalTitle: 'Connect with the LEVRON team',
    modalDescription:
      'Tell us who you would like to speak with and the subject you would like to discuss.',
    interest: 'Strategic partnership',
    message: 'I would like to connect with the LEVRON team regarding a potential relationship.',
  },
} as const satisfies Record<string, EnquiryPreset>

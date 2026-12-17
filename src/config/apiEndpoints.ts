/**
 * Stable API route map for the future investment platform backend.
 * Paths are relative to `VITE_API_BASE`. Keep in sync with OpenAPI when it exists.
 */
export const apiEndpoints = {
  health: '/health',
  content: {
    site: '/content/site',
    navigation: '/content/nav',
    growth: '/content/growth',
    leadership: '/content/leadership',
    faq: '/content/faq',
  },
  contact: {
    submit: '/api/contact',
  },
  leads: {
    calculator: '/leads/calculator',
  },
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    session: '/auth/session',
    refresh: '/auth/refresh',
  },
  portal: {
    summary: '/portal/summary',
    documents: '/portal/documents',
  },
  assistant: {
    chat: '/assistant/chat',
  },
} as const

export type ApiEndpoints = typeof apiEndpoints

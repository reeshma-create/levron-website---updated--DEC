import { useMemo } from 'react'
import { getContentSource, getSiteContent } from '@/services/contentService'

/**
 * Content access hook. Sync today (compiled siteContent).
 * When a CMS is wired, this can hydrate from `fetchRemoteContent` and
 * fall back to local without changing section markup.
 */
export function useSiteContent() {
  return useMemo(
    () => ({
      content: getSiteContent(),
      source: getContentSource(),
    }),
    [],
  )
}

import {
  about,
  calculator,
  clientPortal,
  contact,
  disclaimer,
  faq,
  footer,
  globalPresence,
  hero,
  indiaGrowth,
  lastingImpression,
  leadership,
  nav,
  philosophy,
  platform,
  seo,
  site,
  whyLevron,
  worldChanging,
} from '@/content'
import { apiEndpoints } from '@/config/apiEndpoints'
import { logger } from '@/utils/logger'
import { hasApiBase, apiRequest } from '@/services/http'
import type { CmsSiteDocument, ContentSource } from '@/types/cms'

/**
 * Content repository seam.
 * Today: compiled modules from `siteContent.ts`.
 * Later: hydrate from CMS/BFF (`apiEndpoints.content.*`) with local fallback.
 */
export function getSiteContent() {
  return {
    site,
    seo,
    nav,
    hero,
    about,
    worldChanging,
    indiaGrowth,
    whyLevron,
    philosophy,
    globalPresence,
    platform,
    calculator,
    leadership,
    lastingImpression,
    contact,
    faq,
    footer,
    disclaimer,
    clientPortal,
  }
}

export type SiteContent = ReturnType<typeof getSiteContent>

export function getContentSource(): ContentSource {
  return hasApiBase() ? 'remote' : 'local'
}

export async function fetchRemoteContent<T = unknown>(
  path: string = apiEndpoints.content.site,
): Promise<T | null> {
  if (!hasApiBase()) return null
  try {
    return await apiRequest<T>(path)
  } catch (err) {
    logger.warn('Remote content fetch failed; using local siteContent', err)
    return null
  }
}

/**
 * Attempt CMS document fetch. Until section mappers ship, the live site always
 * renders typed local `siteContent` (never blanks if the API is down).
 * `remote` is returned for progressive hydration / preview tooling.
 */
export async function loadSiteContent(): Promise<{
  content: SiteContent
  source: ContentSource
  remote: CmsSiteDocument | null
}> {
  const local = getSiteContent()
  const remote = await fetchRemoteContent<CmsSiteDocument>(apiEndpoints.content.site)
  if (!remote || remote.schemaVersion !== 1) {
    return { content: local, source: 'local', remote: null }
  }
  return { content: local, source: 'remote', remote }
}

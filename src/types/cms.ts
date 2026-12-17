/**
 * CMS / content-API contracts.
 * Local `siteContent.ts` is the compile-time source of truth today.
 * A headless CMS or BFF should return shapes compatible with these types
 * so section components can switch data source without redesign.
 */

export type CmsLocale = 'en' | 'en-AE' | 'ar'

export type CmsNavItem = {
  id: string
  label: string
}

export type CmsCta = {
  label: string
  href: string
}

export type CmsSeo = {
  title: string
  description: string
  ogImage?: string
  canonicalUrl?: string
}

export type CmsSiteIdentity = {
  company: string
  shortName: string
  hq: string
  city: string
  email: string
  websiteUrl: string
  tagline: string
  logoSrc: string
  faviconSrc: string
}

/** Versioned payload a future CMS/BFF can return. */
export type CmsSiteDocument = {
  schemaVersion: 1
  locale: CmsLocale
  updatedAt: string
  site: CmsSiteIdentity
  seo: CmsSeo
  nav: readonly CmsNavItem[]
  /** Opaque section bags — keep typed in siteContent until CMS lands. */
  sections: Record<string, unknown>
}

export type ContentSource = 'local' | 'remote'

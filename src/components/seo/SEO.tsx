import { Helmet } from 'react-helmet-async'
import { seo, site } from '@/content'

function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.company,
    alternateName: site.shortName,
    url: site.websiteUrl,
    email: site.email,
    logo: site.logoSrc.startsWith('http') ? site.logoSrc : `${site.websiteUrl}${site.logoSrc}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dubai',
      addressCountry: 'AE',
      addressRegion: 'Dubai',
      streetAddress: site.hq,
    },
    areaServed: 'Global',
    description: seo.description,
  }
}

export function SEO() {
  const jsonLd = JSON.stringify(organizationJsonLd())
  const ogImage = site.logoSrc.startsWith('http')
    ? site.logoSrc
    : `${site.websiteUrl}${site.logoSrc.startsWith('/') ? '' : '/'}${site.logoSrc}`

  return (
    <Helmet>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <meta name="robots" content="index,follow" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:url" content={site.websiteUrl} />
      <meta property="og:site_name" content={site.company} />
      <meta property="og:locale" content="en_AE" />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="theme-color" content="#0a1f18" />
      <meta name="referrer" content="strict-origin-when-cross-origin" />
      <link rel="icon" type="image/png" href={site.faviconSrc} />
      <link rel="canonical" href={site.websiteUrl} />
      <script type="application/ld+json">{`\n${jsonLd}\n`}</script>
    </Helmet>
  )
}

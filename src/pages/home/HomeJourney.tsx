import { lazy, Suspense } from 'react'
import { HeroSection } from '@/pages/home/sections/hero/HeroSection'
import { UaeSection } from '@/pages/home/sections/uae/UaeSection'
import { AboutSection } from '@/pages/home/sections/about/AboutSection'
import { products } from '@/content/products'
import { PremiumExperience } from '@/components/premium/PremiumExperience'
import { ReferoExperience } from '@/components/premium/ReferoExperience'
import {
  PremiumProductsSection,
  PremiumWhyLevronSection,
} from '@/pages/home/sections/premium'
import { LeadershipSection } from '@/pages/home/sections/leadership/LeadershipSection'
import { PlatformSection } from '@/pages/home/sections/platform/PlatformSection'
import { WhyIndiaSection } from '@/pages/home/sections/why-india/WhyIndiaSection'
import { WhyIndiaCompactSection } from '@/pages/home/sections/why-india/WhyIndiaCompactSection'
import { WhyAssetsSection } from '@/pages/home/sections/why-assets/WhyAssetsSection'
import { WhyAssetsCompactSection } from '@/pages/home/sections/why-assets/WhyAssetsCompactSection'

/** Experiment: tabbed compact Why chapters. Set false to restore original stacked cards. */
const USE_COMPACT_WHY_CHAPTERS = true

// Restore India's Growth Story film by uncommenting this import and the block in HomeJourney.
// const IndiaGrowthSection = lazy(() =>
//   import('@/pages/home/sections/india-growth/IndiaGrowthSection').then((m) => ({
//     default: m.IndiaGrowthSection,
//   })),
// )
const ContactSection = lazy(() =>
  import('@/pages/home/sections/contact/ContactSection').then((m) => ({
    default: m.ContactSection,
  })),
)

function SectionFallback() {
  return <div className="cine-chapter" aria-hidden style={{ minHeight: '20vh' }} />
}

/**
 * Home → India’s growth film → About LEVRON → Products (list → Why India → Why Real Estate) → …
 * Why India and Why Real Estate are chapters of the Products story, so they sit inside the
 * products group; each keeps its own id so existing anchors and the nav still resolve.
 */
export function HomeJourney({ heroReady = false }: { heroReady?: boolean }) {
  return (
    <div className="cine-journey">
      <HeroSection heroReady={heroReady} />
      {/* India's Growth Story — restore with the IndiaGrowthSection import above.
      <ReferoExperience>
        <Suspense fallback={<SectionFallback />}>
          <IndiaGrowthSection />
        </Suspense>
      </ReferoExperience>
      */}
      <AboutSection />
      <div className="products-chapter" data-chapter="levron-products">
        <PremiumExperience>
          <PremiumProductsSection />
        </PremiumExperience>
        <UaeSection />
        <ReferoExperience>
          {USE_COMPACT_WHY_CHAPTERS ? (
            <>
              <WhyIndiaCompactSection chapter={products.chapters[0]} />
              <WhyAssetsCompactSection chapter={products.chapters[1]} />
            </>
          ) : (
            <>
              <WhyIndiaSection chapter={products.chapters[0]} />
              <WhyAssetsSection chapter={products.chapters[1]} />
            </>
          )}
        </ReferoExperience>
      </div>
      <ReferoExperience>
        <PremiumWhyLevronSection />
      </ReferoExperience>
      <PlatformSection />
      <LeadershipSection />
      <Suspense fallback={<SectionFallback />}>
        <ContactSection />
      </Suspense>
    </div>
  )
}

/** @deprecated Use HomeJourney */
export const BlueprintHome = HomeJourney

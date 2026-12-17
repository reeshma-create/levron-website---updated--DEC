import { globalPresence } from '@/content'
import { IntelMapOutlook } from '@/pages/home/sections/global-presence/IntelMapOutlook'

/** Standalone global outlook chapter (also embedded in Platform). */
export function GlobalPresenceSection() {
  return (
    <section id={globalPresence.id} aria-label={globalPresence.label}>
      <IntelMapOutlook />
    </section>
  )
}

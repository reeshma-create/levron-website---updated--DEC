import { Building2, Landmark, Layers3, Waypoints, type LucideIcon } from 'lucide-react'

/** Drawn skyline shown when a city has no photograph yet. */
const FALLBACK_SKYLINE =
  'M20 148V112h30v36M60 148V84h26v64M96 148V40l14-22 14 22v108M136 148V96h40v52M186 148V70h22v78M218 148V104h44v44M272 148V88h30v60M312 148v-30h28v30M12 148h336'

const RE_VISUALS: Record<
  'traditional' | 'structured' | 'asset' | 'difference',
  { icon: LucideIcon; label: string }
> = {
  traditional: { icon: Building2, label: 'Direct ownership' },
  structured: { icon: Waypoints, label: 'Structured access' },
  asset: { icon: Landmark, label: 'Tangible assets' },
  difference: { icon: Layers3, label: 'Selected exposure' },
}

const TOPIC_ART: Record<string, { caption: string; paths: string[] }> = {
  markets: {
    caption: 'Selected high growth corridors',
    paths: [
      'M48 210C92 150 128 188 176 128S268 72 332 96',
      'M72 248h48v-86H72zM140 248h54v-128H140zM214 248h46v-72H214zM280 248h52v-108H280z',
      'M48 248h300',
    ],
  },
  comparison: {
    caption: 'City level growth comparison',
    paths: [
      'M70 230V118h42v112M142 230V86h42v144M214 230V142h42v88M286 230V168h42v62',
      'M52 230h300',
    ],
  },
  regulatory: {
    caption: 'Regulated investment access',
    paths: [
      'M118 62h164c8 0 14 6 14 14v168c0 8-6 14-14 14H118c-8 0-14-6-14-14V76c0-8 6-14 14-14z',
      'M136 108h128M136 138h128M136 168h86',
      'M248 196a28 28 0 1 1 0.1 0',
    ],
  },
}

/** Compact city skyline masthead; replaceable with an approved photograph later. */
export function CompactCityMedia({
  id,
  name,
  image,
}: {
  id: string
  name: string
  image: string | null
}) {
  return (
    <figure className={`why-india-card__media why-india-card__media--${id} products-why-compact__media`}>
      {image ? (
        <img
          src={image}
          alt={`${name} city landscape`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 0,
            opacity: 0.85
          }}
        />
      ) : (
        <svg
          className="why-india-card__skyline"
          viewBox="0 0 360 160"
          preserveAspectRatio="xMidYMax meet"
          aria-label={`${name} skyline`}
          role="img"
        >
          <path d={FALLBACK_SKYLINE} />
        </svg>
      )}
      <div
        className="why-india-card__overlay"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.3) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />
    </figure>
  )
}

/** Compact Why Real Estate icon masthead. */
export function CompactReMedia({
  kind,
}: {
  kind: keyof typeof RE_VISUALS
}) {
  const { label } = RE_VISUALS[kind]
  
  const imgMap: Record<string, string> = {
    traditional: '/images/why-re-traditional-team.jpg',
    structured: '/images/why-re-structured-office.jpg',
    asset: '/images/topic_markets.jpg',
    difference: '/images/city_hyderabad.jpg',
  }
  const pairPhoto = kind === 'traditional' || kind === 'structured'

  return (
    <figure className={`why-re-card__media why-re-card__media--${kind} products-why-compact__media`} style={{ position: 'relative', overflow: 'hidden' }}>
      <img
        src={imgMap[kind]}
        alt={label}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: pairPhoto ? 'center 42%' : 'center center',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
          opacity: pairPhoto ? 1 : 0.85,
        }}
      />
      <div
        className="why-re-card__overlay"
        style={{
          position: 'absolute',
          inset: 0,
          background: pairPhoto
            ? 'linear-gradient(to bottom, transparent 58%, rgba(3, 22, 16, 0.78) 100%)'
            : 'linear-gradient(to bottom, rgba(3, 22, 16, 0.2) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      {pairPhoto ? null : (
      <figcaption style={{ zIndex: 2 }}>
        <span style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          {label}
        </span>
      </figcaption>
      )}
    </figure>
  )
}

/** Wide-panel illustration for topic tabs. */
export function CompactTopicMedia({
  topic,
  label,
}: {
  topic: keyof typeof TOPIC_ART
  label: string
}) {
  const art = TOPIC_ART[topic]

  return (
    <figure className={`products-why-compact__media products-why-compact__media--topic products-why-compact__media--${topic}`} style={{ position: 'relative', overflow: 'hidden' }}>
      <img
        src={`/images/topic_${topic}.jpg`}
        alt={label}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
          opacity: 0.85
        }}
      />
      <div
        className="why-india-card__overlay"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.2) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />
      <figcaption style={{ zIndex: 2 }}>
        <span style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          {art.caption}
        </span>
      </figcaption>
    </figure>
  )
}

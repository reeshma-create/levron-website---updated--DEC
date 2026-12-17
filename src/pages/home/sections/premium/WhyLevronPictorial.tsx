/** Context pictorials for Why LEVRON LaunchFolio cards — brand emerald / gold / cream. */
export function WhyLevronPictorial({ id }: { id: string }) {
  const imgMap: Record<string, { src: string; label: string }> = {
    'early-access': {
      src: '/images/topic_markets.jpg',
      label: 'Access',
    },
    selection: {
      src: '/images/topic_comparison.jpg',
      label: 'Select',
    },
    structure: {
      src: '/images/cln_credit.jpg',
      label: 'Structure',
    },
    oversight: {
      src: '/images/topic_regulatory.jpg',
      label: 'Oversight',
    },
  }

  const item = imgMap[id] || imgMap['early-access']

  return (
    <div className="wl-pictorial" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <img
        src={item.src}
        alt={item.label}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.2) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '0.6rem',
          left: '0.8rem',
          zIndex: 2,
          fontFamily: 'Outfit, Inter, sans-serif',
          fontSize: '0.62rem',
          fontWeight: 600,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        <span style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
          {item.label}
        </span>
      </div>
    </div>
  )
}

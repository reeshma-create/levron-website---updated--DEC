type Props = {
  className?: string
  size?: 'sm' | 'md'
  /** Extra lively motion when chat is open / idle */
  lively?: boolean
}

/** Cute palm-tree pet — pure SVG + CSS, no static PNG. */
export function PalmPet({ className = '', size = 'md', lively = true }: Props) {
  return (
    <span
      className={`palm-pet palm-pet--${size}${lively ? ' palm-pet--lively' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden
    >
      <svg className="palm-pet__svg" viewBox="0 0 80 88" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* soft ground shadow */}
        <ellipse className="palm-pet__shadow" cx="40" cy="82" rx="18" ry="4" fill="rgba(3,22,16,0.35)" />

        {/* pot / body */}
        <g className="palm-pet__body">
          <path
            d="M26 58c0-2.5 2-4.5 4.5-4.5h19c2.5 0 4.5 2 4.5 4.5v6.5c0 5.5-4.5 10-10 10H36c-5.5 0-10-4.5-10-10V58z"
            fill="#2a6b52"
          />
          <path
            d="M28 58.5h24v3.2c0 1.2-.9 2.2-2.1 2.2H30.1c-1.2 0-2.1-1-2.1-2.2V58.5z"
            fill="#3d9b6a"
          />
          <path d="M32 72.5h16" stroke="#c9a84c" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          {/* cheeks */}
          <circle cx="31.5" cy="64" r="2.2" fill="#e8a090" opacity="0.55" />
          <circle cx="48.5" cy="64" r="2.2" fill="#e8a090" opacity="0.55" />
          {/* eyes */}
          <g className="palm-pet__eyes">
            <ellipse className="palm-pet__eye" cx="34.5" cy="63.2" rx="2.1" ry="2.4" fill="#0a1f16" />
            <ellipse className="palm-pet__eye" cx="45.5" cy="63.2" rx="2.1" ry="2.4" fill="#0a1f16" />
            <circle className="palm-pet__spark" cx="35.2" cy="62.4" r="0.7" fill="#fff" />
            <circle className="palm-pet__spark" cx="46.2" cy="62.4" r="0.7" fill="#fff" />
          </g>
          {/* smile */}
          <path
            className="palm-pet__smile"
            d="M36.5 67.2c1.2 1.4 5.8 1.4 7 0"
            stroke="#0a1f16"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>

        {/* trunk */}
        <g className="palm-pet__trunk">
          <path
            d="M38.2 56c.4-6.5 1.1-14.5 1.8-22.2.2-2.2 1.6-3.2 2.2-1.2.8 2.6 1.2 12.8 1.6 20.4"
            stroke="#8a6a2a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M39.2 54c.3-5 0.8-12 1.4-18"
            stroke="#c9a84c"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* fronds */}
        <g className="palm-pet__crown">
          <g className="palm-pet__frond palm-pet__frond--l">
            <path
              d="M40 34c-8-2-16-1-22 4 5-1 11 0 16 3 3 1.5 5.5 2 6 1"
              fill="#2f8f5b"
            />
            <path
              d="M40 33c-7-5-15-9-23-8 6 0 12 3 17 7 3 2.2 5 3.2 6 1"
              fill="#3d9b6a"
            />
          </g>
          <g className="palm-pet__frond palm-pet__frond--r">
            <path
              d="M41 34c8-2 16-1 22 4-5-1-11 0-16 3-3 1.5-5.5 2-6 1"
              fill="#2f8f5b"
            />
            <path
              d="M41 33c7-5 15-9 23-8-6 0-12 3-17 7-3 2.2-5 3.2-6 1"
              fill="#3d9b6a"
            />
          </g>
          <g className="palm-pet__frond palm-pet__frond--t">
            <path
              d="M40.5 32c-1-9 2-16 8-20-4 4-5 10-4.5 16.5.2 2.5-.8 4-3.5 3.5z"
              fill="#48b87a"
            />
            <path
              d="M40 32c1-9-2-16-8-20 4 4 5 10 4.5 16.5-.2 2.5.8 4 3.5 3.5z"
              fill="#3d9b6a"
            />
          </g>
          {/* little gold coconut accents */}
          <circle cx="38" cy="36.5" r="2.1" fill="#d4b06a" />
          <circle cx="43" cy="37.5" r="1.7" fill="#c9a84c" />
        </g>
      </svg>
    </span>
  )
}

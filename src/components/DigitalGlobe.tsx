import { useState } from 'react';

export interface GlobeDistrict {
  name: string;
  d: string;
}

interface DigitalGlobeProps {
  compact?: boolean;
  className?: string;
  // When districts are supplied (homepage hero), the Bangladesh map inside
  // the globe becomes clickable district polygons. Without them the globe
  // stays static with the single outline (e.g. splash screen).
  districts?: GlobeDistrict[];
  selectedDistrict?: string;
  onSelectDistrict?: (name: string) => void;
}

export function DigitalGlobe({
  compact = false,
  className = '',
  districts,
  selectedDistrict,
  onSelectDistrict,
}: DigitalGlobeProps) {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const interactive = Boolean(districts && districts.length > 0 && onSelectDistrict);
  const orderedDistricts = interactive
    ? [...(districts ?? [])].sort(
        (a, b) =>
          Number(a.name === selectedDistrict) - Number(b.name === selectedDistrict),
      )
    : [];

  return (
    <div
      className={`relative flex items-center justify-center select-none ${
        compact ? 'h-56 w-56 sm:h-64 sm:w-64' : 'h-72 w-72 sm:h-96 sm:w-96'
      } ${className}`}
      aria-hidden={interactive ? undefined : true}
    >
      {/* Subtle atmospheric radial illumination behind globe */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full opacity-55 blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 42% 38%, rgba(6,182,212,0.34), rgba(0,106,78,0.28) 52%, rgba(6,20,40,0) 76%)',
        }}
      />

      <svg
        viewBox="0 0 420 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full"
        role={interactive ? 'group' : undefined}
        aria-label={interactive ? 'Interactive map of the 64 districts of Bangladesh' : undefined}
      >
        <defs>
          <radialGradient id="bvGlobeSphere" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#0E4A5A" />
            <stop offset="48%" stopColor="#08283B" />
            <stop offset="100%" stopColor="#041022" />
          </radialGradient>
          <linearGradient id="bvOrbitGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#006A4E" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#10B981" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="bvOrbitRed" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F42A41" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#F42A41" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.1" />
          </linearGradient>
          <clipPath id="bvGlobeClip">
            <circle cx="210" cy="210" r="136" />
          </clipPath>
        </defs>

        {/* Outer Orbital Rings */}
        <g className="animate-bv-orbit" pointerEvents="none">
          <circle
            cx="210"
            cy="210"
            r="186"
            stroke="url(#bvOrbitGreen)"
            strokeWidth="1.5"
            strokeDasharray="10 8"
          />
          <circle cx="396" cy="210" r="4" fill="#06B6D4" />
          <circle cx="24" cy="210" r="3" fill="#10B981" />
        </g>

        <g className="animate-bv-orbit-reverse" pointerEvents="none">
          <ellipse
            cx="210"
            cy="210"
            rx="168"
            ry="66"
            transform="rotate(-24 210 210)"
            stroke="url(#bvOrbitRed)"
            strokeWidth="2"
          />
          <circle cx="358" cy="144" r="4.5" fill="#F42A41" />
        </g>

        {/* Core Digital Globe Sphere */}
        <circle
          cx="210"
          cy="210"
          r="136"
          fill="url(#bvGlobeSphere)"
          stroke="#06B6D4"
          strokeOpacity="0.32"
          strokeWidth="1.5"
          pointerEvents="none"
        />

        {/* Latitude & Longitude Wireframe */}
        <g clipPath="url(#bvGlobeClip)" stroke="#06B6D4" strokeOpacity="0.22" strokeWidth="1" pointerEvents="none">
          <ellipse cx="210" cy="210" rx="136" ry="38" />
          <ellipse cx="210" cy="210" rx="136" ry="82" />
          <ellipse cx="210" cy="210" rx="136" ry="116" />
          <ellipse cx="210" cy="210" rx="36" ry="136" />
          <ellipse cx="210" cy="210" rx="82" ry="136" />
          <ellipse cx="210" cy="210" rx="116" ry="136" />
          <line x1="74" y1="210" x2="346" y2="210" />
          <line x1="210" y1="74" x2="210" y2="346" />
        </g>

        {/* Bangladesh map inside the globe: clickable districts when
            interactive, otherwise the static outline (also the loading /
            fetch-failure fallback). */}
        <g clipPath="url(#bvGlobeClip)">
          {interactive ? (
            orderedDistricts.map((district) => {
              const isSelected = district.name === selectedDistrict;
              const isHovered = district.name === hoveredDistrict;
              return (
                <path
                  key={district.name}
                  d={district.d}
                  fill={isSelected ? '#F42A41' : isHovered ? '#34D399' : '#10B981'}
                  stroke={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.45)'}
                  strokeWidth={isSelected ? 1.2 : 0.6}
                  strokeLinejoin="round"
                  tabIndex={0}
                  role="button"
                  aria-label={district.name}
                  aria-pressed={isSelected}
                  style={{ cursor: 'pointer', outline: 'none', transition: 'fill 150ms ease' }}
                  onClick={() => onSelectDistrict?.(district.name)}
                  onMouseEnter={() => setHoveredDistrict(district.name)}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onFocus={() => setHoveredDistrict(district.name)}
                  onBlur={() => setHoveredDistrict(null)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectDistrict?.(district.name);
                    }
                  }}
                >
                  <title>{district.name}</title>
                </path>
              );
            })
          ) : (
            <path
              d="M138 102 L145 111 L154 116 L169 122 L183 127 L196 124 L199 136 L197 151 L210 152 L226 155 L241 156 L255 159 L269 160 L282 161 L285 176 L282 192 L280 206 L268 215 L255 223 L249 232 L257 241 L266 250 L269 262 L272 277 L280 291 L282 309 L280 316 L271 298 L266 284 L259 269 L248 257 L235 248 L228 260 L217 259 L210 269 L199 264 L190 271 L179 266 L169 273 L160 262 L158 246 L153 230 L148 214 L141 201 L131 187 L133 170 L139 158 L129 143 L130 127 L135 115 Z"
              fill="#10B981"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          )}

          {/* Decorations on top; clicks pass through to the districts. */}
          <g pointerEvents="none">
            {/* Connecting Global Arcs from Dhaka to Diaspora Hubs */}
            <path
              d="M212 204Q152 152 104 174"
              stroke="#06B6D4"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity="0.85"
            />
            <path
              d="M212 204Q272 158 318 182"
              stroke="#10B981"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity="0.85"
            />
            <path
              d="M212 204Q256 266 300 282"
              stroke="#F42A41"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity="0.8"
            />
            <path
              d="M212 204Q166 262 128 278"
              stroke="#06B6D4"
              strokeWidth="1.25"
              strokeDasharray="3 4"
              strokeOpacity="0.7"
            />

            {/* Dhaka Origin Anchor */}
            <circle cx="212" cy="204" r="11" fill="#F42A41" fillOpacity="0.28" />
            <circle cx="212" cy="204" r="5" fill="#F42A41" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Regional & Global Nodes */}
            <circle cx="104" cy="174" r="3.5" fill="#06B6D4" />
            <circle cx="318" cy="182" r="3.5" fill="#10B981" />
            <circle cx="300" cy="282" r="3.5" fill="#F42A41" />
            <circle cx="128" cy="278" r="3" fill="#06B6D4" />
          </g>
        </g>

        {/* Sweeping Red & Green National Orbital Ribbon */}
        <path
          d="M52 254C118 312 276 286 368 158"
          stroke="#006A4E"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.85"
          pointerEvents="none"
        />
        <path
          d="M66 264C138 314 282 282 360 166"
          stroke="#F42A41"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.9"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}

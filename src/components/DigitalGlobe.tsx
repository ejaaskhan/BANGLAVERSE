interface DigitalGlobeProps {
  compact?: boolean;
  className?: string;
}

export function DigitalGlobe({ compact = false, className = '' }: DigitalGlobeProps) {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${
        compact ? 'h-56 w-56 sm:h-64 sm:w-64' : 'h-72 w-72 sm:h-96 sm:w-96'
      } ${className}`}
      aria-hidden="true"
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
        <g className="animate-bv-orbit">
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

        <g className="animate-bv-orbit-reverse">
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
        />

        {/* Latitude & Longitude Wireframe */}
        <g clipPath="url(#bvGlobeClip)" stroke="#06B6D4" strokeOpacity="0.22" strokeWidth="1">
          <ellipse cx="210" cy="210" rx="136" ry="38" />
          <ellipse cx="210" cy="210" rx="136" ry="82" />
          <ellipse cx="210" cy="210" rx="136" ry="116" />
          <ellipse cx="210" cy="210" rx="36" ry="136" />
          <ellipse cx="210" cy="210" rx="82" ry="136" />
          <ellipse cx="210" cy="210" rx="116" ry="136" />
          <line x1="74" y1="210" x2="346" y2="210" />
          <line x1="210" y1="74" x2="210" y2="346" />
        </g>

        {/* Stylized Continents & Bangladesh Central Node */}
        <g clipPath="url(#bvGlobeClip)">
          {/* Highlighted Bangladesh Silhouette Emblem in Center */}
          <path
            d="M140 103 L148 113 L160 117 L172 124 L184 127 L192 125 L199 134 L201 149 L210 153 L224 156 L235 157 L250 160 L264 161 L278 164 L283 178 L282 194 L279 207 L268 217 L253 224 L247 233 L255 240 L264 249 L268 260 L271 275 L279 289 L281 307 L279 315 L270 299 L265 284 L258 269 L246 256 L234 250 L225 263 L213 270 L197 271 L183 267 L169 272 L160 260 L159 244 L154 228 L149 212 L142 199 L132 185 L134 169 L138 156 L130 142 L131 127 L136 115 Z"
            fill="#10B981"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />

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

        {/* Sweeping Red & Green National Orbital Ribbon */}
        <path
          d="M52 254C118 312 276 286 368 158"
          stroke="#006A4E"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M66 264C138 314 282 282 360 166"
          stroke="#F42A41"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      </svg>
    </div>
  );
}

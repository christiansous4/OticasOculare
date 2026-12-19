/**
 * Matte obsidian-black designer frame inspired directly by the store's Carmim panto silhouette
 * (flared outer corners with vertical metallic diamond rivets and keyhole bridge),
 * rendered with deep dark solar lenses and a continuous studio light reflection sweep.
 */
export function OpticalLensMark() {
  return (
    <div
      aria-hidden="true"
      className="mb-3.5 sm:mb-4 lg:mb-5 flex items-center justify-center lg:justify-start"
    >
      <div className="relative inline-flex items-center justify-center animate-oculare-eyewear-turn">
        <svg
          viewBox="0 0 248 92"
          width="248"
          height="92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[144px] sm:w-[164px] lg:w-[176px] h-auto overflow-visible drop-shadow-[0_10px_20px_rgba(16,18,18,0.22)]"
        >
          <defs>
            {/* Unified panto lens openings matching the matte-black Carmim silhouette */}
            <clipPath id="oculare-carmim-dark-lenses">
              <path d="M 27 33 C 27.5 21, 38.5 16.5, 62 16.5 C 86 16.5, 99.5 21.5, 102 35 C 105 52, 94.5 74.5, 68 75.5 C 40 76.5, 25.5 57, 27 33 Z" />
              <path d="M 221 33 C 220.5 21, 209.5 16.5, 186 16.5 C 162 16.5, 148.5 21.5, 146 35 C 143 52, 153.5 74.5, 180 75.5 C 208 76.5, 222.5 57, 221 33 Z" />
            </clipPath>

            {/* Satin matte-black acetate frame */}
            <linearGradient id="oculare-matte-black" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2E3031" />
              <stop offset="32%" stopColor="#141516" />
              <stop offset="68%" stopColor="#1E2021" />
              <stop offset="100%" stopColor="#0D0E0E" />
            </linearGradient>

            {/* Subtle top bevel highlight for authentic matte acetate depth */}
            <linearGradient id="oculare-acetate-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#525658" stopOpacity="0" />
              <stop offset="50%" stopColor="#868B8E" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#525658" stopOpacity="0" />
            </linearGradient>

            {/* Signature brushed silver diamond pin rivets */}
            <linearGradient id="oculare-silver-rivet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A9AEB0" />
              <stop offset="48%" stopColor="#F4F6F6" />
              <stop offset="100%" stopColor="#7C8183" />
            </linearGradient>

            {/* Deep dark solar lenses */}
            <linearGradient id="oculare-dark-solar-glass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#060808" />
              <stop offset="44%" stopColor="#101514" />
              <stop offset="78%" stopColor="#1A2220" />
              <stop offset="100%" stopColor="#090C0C" />
            </linearGradient>

            {/* Crisp studio white-silver reflection ribbon on dark lenses */}
            <linearGradient id="oculare-dark-lens-beam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#D7DFDD" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.58" />
              <stop offset="68%" stopColor="#E6ECEA" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle angled black temple hints for 3D realism */}
          <path
            d="M 6 20 L 14 19 L 15 28.5 L 7 29 Z"
            fill="#141516"
          />
          <path
            d="M 242 20 L 234 19 L 233 28.5 L 241 29 Z"
            fill="#141516"
          />

          {/* Sculpted Carmim matte-black acetate front with keyhole bridge & flared corners */}
          <path
            d="
              M 11 19
              C 11 16, 17 15, 25 14
              C 36 10.5, 48 9.2, 62 9.2
              C 88 9.2, 105 14.5, 111.5 23
              C 116 20, 132 20, 136.5 23
              C 143 14.5, 160 9.2, 186 9.2
              C 200 9.2, 212 10.5, 223 14
              C 231 15, 237 16, 237 19
              L 236 27
              C 233 29.5, 231 32, 230.5 36.5
              C 229.5 62, 212.5 83.5, 180.5 84.5
              C 148.5 85.2, 135 61.5, 133.5 39
              C 132.5 33, 128.5 29.5, 124 29.5
              C 119.5 29.5, 115.5 33, 114.5 39
              C 113 61.5, 99.5 85.2, 67.5 84.5
              C 35.5 83.5, 18.5 62, 17.5 36.5
              C 17 32, 15 29.5, 12 27
              Z
            "
            fill="url(#oculare-matte-black)"
          />

          {/* Signature vertical diamond silver rivets on both outer corners (just like Carmim) */}
          <path
            d="M 19.5 18.8 L 21.8 22.8 L 19.5 26.8 L 17.2 22.8 Z"
            fill="url(#oculare-silver-rivet)"
          />
          <path
            d="M 228.5 18.8 L 230.8 22.8 L 228.5 26.8 L 226.2 22.8 Z"
            fill="url(#oculare-silver-rivet)"
          />

          {/* Deep dark solar lenses with studio skylight & synchronized moving reflection */}
          <g clipPath="url(#oculare-carmim-dark-lenses)">
            <rect x="20" y="12" width="208" height="68" fill="url(#oculare-dark-solar-glass)" />

            {/* Soft top studio skylight reflection across dark glass */}
            <path
              d="M 20 14 L 228 14 L 228 33 C 176 38, 72 36, 20 31 Z"
              fill="#FFFFFF"
              fillOpacity="0.11"
            />

            {/* Synchronized diagonal studio light ribbon gliding continuously across both dark lenses */}
            <g className="animate-oculare-designer-sheen">
              <rect
                x="-68"
                y="-4"
                width="36"
                height="104"
                transform="skewX(-22)"
                fill="url(#oculare-dark-lens-beam)"
              />
              <rect
                x="-22"
                y="-4"
                width="7"
                height="104"
                transform="skewX(-22)"
                fill="#FFFFFF"
                fillOpacity="0.28"
              />
            </g>

            {/* Very subtle inner edge specular contour inside lenses */}
            <path
              d="M 27 33 C 27.5 21, 38.5 16.5, 62 16.5 C 86 16.5, 99.5 21.5, 102 35 C 105 52, 94.5 74.5, 68 75.5 C 40 76.5, 25.5 57, 27 33 Z"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
            <path
              d="M 221 33 C 220.5 21, 209.5 16.5, 186 16.5 C 162 16.5, 148.5 21.5, 146 35 C 143 52, 153.5 74.5, 180 75.5 C 208 76.5, 222.5 57, 221 33 Z"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </g>

          {/* Subtle glossy rim bevel highlight moving across the matte-black browline */}
          <path
            d="M 30 12.2 C 44 9.5, 76 9.5, 96 15.2"
            stroke="url(#oculare-acetate-sheen)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="animate-oculare-brow-pulse"
          />
          <path
            d="M 152 15.2 C 172 9.5, 204 9.5, 218 12.2"
            stroke="url(#oculare-acetate-sheen)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="animate-oculare-brow-pulse [animation-delay:0.22s]"
          />
        </svg>
      </div>
    </div>
  );
}

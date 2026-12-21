import React from 'react';

interface BrandLogoProps {
  light?: boolean;
  compact?: boolean;
}

/**
 * Faithful vector remake of the official Jambula Country Hotel logo
 * from hero-1.webp: thin open gold ring + tall dark forest-green serif "J"
 * crossed diagonally by a graceful fern/palm frond + JAMBULA wordmark
 * with gold side-bars around COUNTRY HOTEL.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ light = false, compact = false }) => {
  const green = light ? '#f7efd9' : '#154c1c';
  const leafFill = light ? '#d5a84f' : '#154c1c';
  const gold = light ? '#e2c27e' : '#a98137';

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Emblem Mark */}
      <svg
        viewBox="0 0 110 110"
        className="h-11 w-11 shrink-0 sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        {/* Tapered open gold ring (matches hero-1.webp) */}
        <path
          d="M 55 7 C 84 7 104 30 100 58 C 96 86 72 103 45 99 C 19 95 4 72 8 45 C 11 26 24 12 42 8"
          fill="none"
          stroke={gold}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 14 78 C 8 64 7 45 16 28 C 22 17 33 10 46 8"
          fill="none"
          stroke={gold}
          strokeWidth="1.2"
          opacity="0.7"
          strokeLinecap="round"
        />

        {/* Classic bold serif capital J */}
        <path
          d="M 46 21 L 78 21 L 78 24.5 L 70 25.5 C 68.5 25.7 67.5 27 67.5 29 L 67.5 76 C 67.5 89.5 58 98 43 98 C 33 98 25 93 22 86.5 C 21.3 85 22.4 83.2 24 83.2 C 26 83.2 27.5 84.5 29 86.5 C 32.5 91.2 37.5 93.2 43.2 93.2 C 50.8 93.2 54.5 88 54.5 76.5 L 54.5 29 C 54.5 27 53.5 25.7 52 25.5 L 46 24.5 Z"
          fill={green}
        />

        {/* Diagonal palm/fern frond crossing the J (faithful to banner) */}
        <g>
          {/* Main stem */}
          <path
            d="M 14 97 C 28 77 48 53 76 26"
            fill="none"
            stroke={leafFill}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Left leaflets */}
          <path d="M 31 74 C 25 66 24 58 26 52 C 30 57 32 65 34 71 Z" fill={leafFill} />
          <path d="M 39 65 C 33 56 32 48 34 41 C 38 47 40 55 42 62 Z" fill={leafFill} />
          <path d="M 48 55 C 42 46 42 37 44 30 C 48 36 50 45 51 52 Z" fill={leafFill} />
          <path d="M 57 46 C 53 38 53 30 56 24 C 59 30 60 38 60 44 Z" fill={leafFill} />
          <path d="M 65 38 C 63 32 64 26 67 22 C 68 27 68 33 67 37 Z" fill={leafFill} />
          {/* Right leaflets */}
          <path d="M 35 72 C 44 68 53 67 60 68 C 54 72 45 75 37 76 Z" fill={leafFill} />
          <path d="M 43 63 C 53 58 62 56 70 57 C 64 62 54 65 45 67 Z" fill={leafFill} />
          <path d="M 52 53 C 62 47 71 45 79 45 C 73 50 63 54 54 56 Z" fill={leafFill} />
          <path d="M 61 44 C 70 38 78 36 85 36 C 79 41 70 44 63 47 Z" fill={leafFill} />
          <path d="M 69 35 C 76 31 82 29 88 28 C 83 32 76 36 70 38 Z" fill={leafFill} />
        </g>
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif text-[22px] font-bold tracking-[0.06em] sm:text-[26px] ${
              light ? 'text-white' : 'text-[#154c1c]'
            }`}
          >
            JAMBULA
          </span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="h-[2px] w-3.5 rounded-full" style={{ backgroundColor: gold }} />
            <span
              className="text-[8.5px] font-semibold uppercase tracking-[0.18em] sm:text-[9.5px]"
              style={{ color: gold }}
            >
              Country Hotel
            </span>
            <span className="h-[2px] w-3.5 rounded-full" style={{ backgroundColor: gold }} />
          </div>
        </div>
      )}
    </div>
  );
};

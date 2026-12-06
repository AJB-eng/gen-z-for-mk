import React from 'react';
import { assetUrl } from '../lib/assets';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official GEN Z'S 4 GEN MK circular crest logo extracted from the supplied brand PDF:
 * black disc, red outer ring, twin yellow rings, curved white typography, yellow "4",
 * and the crisp white stencil portrait.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  const dimensions =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : 'w-14 h-14 sm:w-16 sm:h-16';

  const uid = React.useId().replace(/:/g, '');
  const clipId = `logoPortraitClip-${uid}`;
  const topArcId = `logoTopArc-${uid}`;
  const bottomArcId = `logoBottomArc-${uid}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none shrink-0 ${dimensions} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1000 1000" className="w-full h-full drop-shadow-md">
        <defs>
          <clipPath id={clipId}>
            <circle cx="500" cy="486" r="294" />
          </clipPath>
          <path id={topArcId} d="M 155,500 A 345,345 0 1,1 845,500" />
          <path id={bottomArcId} d="M 110,500 A 390,390 0 0,0 890,500" />
        </defs>

        {/* Outer Black Disc */}
        <circle cx="500" cy="500" r="492" fill="#000000" />

        {/* Outer Red Ring & Outer Yellow Ring */}
        <circle cx="500" cy="500" r="479" fill="none" stroke="#D60000" strokeWidth="26" />
        <circle cx="500" cy="500" r="459" fill="none" stroke="#FFF503" strokeWidth="14" />

        {/* Inner Yellow Ring */}
        <circle cx="500" cy="500" r="312" fill="none" stroke="#FFF503" strokeWidth="16" />

        {/* Official White Stencil Portrait */}
        <g clipPath={`url(#${clipId})`}>
          <image
            href={assetUrl('/images/logo-portrait.png')}
            x="216"
            y="212"
            width="568"
            height="568"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>

        {/* Curved Top Typography: GEN Z'S */}
        <text
          fill="#FFFFFF"
          fontFamily="Montserrat, Arial Black, sans-serif"
          fontWeight="800"
          fontSize="94"
          letterSpacing="3"
        >
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            GEN Z’S
          </textPath>
        </text>

        {/* Curved Bottom Typography: GEN MK */}
        <text
          fill="#FFFFFF"
          fontFamily="Montserrat, Arial Black, sans-serif"
          fontWeight="800"
          fontSize="92"
          letterSpacing="4"
        >
          <textPath
            href={`#${bottomArcId}`}
            startOffset="50%"
            textAnchor="middle"
            dominantBaseline="central"
          >
            GEN MK
          </textPath>
        </text>

        {/* Bold Wide Yellow 4 */}
        <text
          x="500"
          y="768"
          textAnchor="middle"
          fill="#FFF503"
          fontFamily="Montserrat, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="260"
          transform="translate(500,0) scale(1.18, 0.96) translate(-500,0)"
        >
          4
        </text>
      </svg>
    </div>
  );
};

import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Circular movement emblem faithful to the supplied visual reference screenshot.
 * Can be swapped cleanly with a verified official SVG/PNG asset once supplied by the Secretariat.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  const dimensions =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : 'w-14 h-14 sm:w-16 sm:h-16';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none shrink-0 ${dimensions} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
        {/* Outer Black & Yellow Ring */}
        <circle cx="60" cy="60" r="58" fill="#111111" stroke="#111111" strokeWidth="2" />
        <circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#FFD000" strokeWidth="4.5" />

        {/* GEN Z FOR MK Emblem Text */}
        <text
          x="60"
          y="41"
          textAnchor="middle"
          fontFamily="Montserrat, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="21"
          letterSpacing="-0.5"
          fill="#111111"
        >
          GEN Z
        </text>

        {/* Mini Uganda Flag Accent beside FOR MK */}
        <g transform="translate(21, 47)">
          <rect x="0" y="0" width="13" height="2.6" fill="#111111" />
          <rect x="0" y="2.6" width="13" height="2.6" fill="#FFD000" />
          <rect x="0" y="5.2" width="13" height="2.6" fill="#D90000" />
          <rect x="0" y="7.8" width="13" height="2.6" fill="#111111" />
          <rect x="0" y="10.4" width="13" height="2.6" fill="#FFD000" />
        </g>

        <text
          x="67"
          y="59"
          textAnchor="middle"
          fontFamily="Montserrat, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="14.5"
          letterSpacing="-0.4"
          fill="#111111"
        >
          FOR MK
        </text>

        {/* Sweeping Ugandan Tri-Colour Ribbon */}
        <path d="M16 74 Q60 64 104 69 L102 74 Q60 69 18 79 Z" fill="#111111" />
        <path d="M18 79 Q60 69 102 74 L100 79 Q60 74 20 84 Z" fill="#FFD000" />
        <path d="M20 84 Q60 74 100 79 L97 83.5 Q60 78.5 23 88 Z" fill="#D90000" />

        {/* Clip bottom inside inner circle for youth silhouettes */}
        <clipPath id="emblemInnerClip">
          <circle cx="60" cy="60" r="51.5" />
        </clipPath>
        <g clipPath="url(#emblemInnerClip)">
          {/* Left silhouette */}
          <circle cx="42" cy="91" r="6.5" fill="#111111" />
          <path d="M31 112 C31 99 53 99 53 112 Z" fill="#111111" />
          {/* Right silhouette */}
          <circle cx="78" cy="91" r="6.5" fill="#111111" />
          <path d="M67 112 C67 99 89 99 89 112 Z" fill="#111111" />
          {/* Center foreground youth leader silhouette */}
          <circle cx="60" cy="87" r="8" fill="#111111" stroke="#FFFFFF" strokeWidth="1.2" />
          <path
            d="M46 113 C46 97 74 97 74 113 Z"
            fill="#111111"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        </g>
      </svg>
    </div>
  );
};

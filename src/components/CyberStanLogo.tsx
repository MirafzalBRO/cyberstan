import React, { useId } from 'react';

interface CyberStanLogoProps {
  className?: string;
  variant?: 'horizontal' | 'stacked';
}

const LOGO_SRC = '/assets/aistudio/image_62f2e660.png';

/**
 * Renders the official CyberStan logo directly from the uploaded asset.
 * Uses an sRGB feColorMatrix filter to cleanly knock out the RGB white
 * background into true anti-aliased transparency with zero white halo on dark
 * surfaces.
 */
export const CyberStanLogo: React.FC<CyberStanLogoProps> = ({
  className = '',
  variant = 'horizontal',
}) => {
  const filterId = useId().replace(/:/g, '');

  if (variant === 'stacked') {
    return (
      <span className={`inline-flex items-center select-none shrink-0 ${className}`}>
        <svg
          viewBox="120 40 1280 940"
          className="h-20 w-auto block"
          role="img"
          aria-label="CyberStan"
        >
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="
                  0    0 0 0 0
                  0    0 0 0 0.92
                  0    0 0 0 0.48
                  -1.2 0 0 0 1.18
                "
              />
            </filter>
          </defs>
          <image
            href={LOGO_SRC}
            x="0"
            y="0"
            width="1523"
            height="1033"
            filter={`url(#${filterId})`}
            preserveAspectRatio="xMidYMid meet"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {/* Cropped official orbital globe emblem from the uploaded CyberStan logo */}
      <svg
        viewBox="130 50 1265 655"
        className="h-8 w-auto block shrink-0"
        aria-hidden="true"
      >
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0    0 0 0 0
                0    0 0 0 0.92
                0    0 0 0 0.48
                -1.2 0 0 0 1.18
              "
            />
          </filter>
        </defs>
        <image
          href={LOGO_SRC}
          x="0"
          y="0"
          width="1523"
          height="1033"
          filter={`url(#${filterId})`}
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
      <span className="font-display font-semibold tracking-tight text-lg text-[#F4F6F5]">
        Cyber<span className="text-[#00E676]">Stan</span>
      </span>
    </span>
  );
};

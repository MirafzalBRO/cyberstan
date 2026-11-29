import React from 'react';

interface CyberStanLogoProps {
  className?: string;
  variant?: 'horizontal' | 'stacked';
}

const LOGO_SRC = '/assets/aistudio/ebe65817-a51f-4c8b-bc8f-f9668612c7f2_d1dfe600.png';

/**
 * Renders the CyberStan wordmark logo with Uzbek do'ppi emblem directly from
 * the uploaded transparent PNG, cropped cleanly to its artwork bounds.
 */
export const CyberStanLogo: React.FC<CyberStanLogoProps> = ({
  className = '',
  variant = 'horizontal',
}) => {
  const heightClass =
    variant === 'stacked' ? 'h-12 sm:h-14 w-auto block' : 'h-9 sm:h-10 w-auto block';

  return (
    <span className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <svg
        viewBox="170 269 1359 310"
        className={heightClass}
        role="img"
        aria-label="CyberStan"
      >
        <image
          href={LOGO_SRC}
          x="0"
          y="0"
          width="1672"
          height="941"
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
    </span>
  );
};

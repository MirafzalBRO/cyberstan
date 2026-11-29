import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { DomainId } from '../data/domains';

interface DomainEmblemProps {
  domain: DomainId;
  className?: string;
}

/**
 * Minimalist custom geometric technical emblems for CyberStan's four domains.
 */
export const DomainEmblem: React.FC<DomainEmblemProps> = ({
  domain,
  className = 'w-6 h-6',
}) => {
  switch (domain) {
    case 'ai':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="5" cy="7" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="5" cy="17" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="2.25" stroke="#00E676" strokeWidth="1.5" />
          <circle cx="19" cy="7" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="19" cy="17" r="2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M6.8 8.2L10.1 10.6M6.8 15.8L10.1 13.4M13.9 10.6L17.2 8.2M13.9 13.4L17.2 15.8"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeOpacity="0.7"
          />
        </svg>
      );
    case 'cybersecurity':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L19.5 6.5V12.2C19.5 16.5 16.3 19.9 12 21.5C7.7 19.9 4.5 16.5 4.5 12.2V6.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M12 7.5L15.5 9.2V12.4C15.5 14.7 14 16.5 12 17.4C10 16.5 8.5 14.7 8.5 12.4V9.2L12 7.5Z"
            stroke="#00E676"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'competitive-programming':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="5" height="5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="15" y="4" width="5" height="5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="9.5" y="15" width="5" height="5" stroke="#00E676" strokeWidth="1.5" />
          <path
            d="M9 6.5H15M6.5 9V12.5H12V15M17.5 9V12.5H12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeOpacity="0.8"
          />
        </svg>
      );
    case 'innovation':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L20.5 7.75V16.25L12 21L3.5 16.25V7.75L12 3Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M12 3V12M12 12L20.5 7.75M12 12L3.5 7.75M12 12V21"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
          <circle cx="12" cy="12" r="2.2" fill="#00E676" />
        </svg>
      );
  }
};

interface ProjectDiagramProps {
  variant: 'neural-graph' | 'security-mesh' | 'algo-tree' | 'system-blueprint';
}

/**
 * Scroll-scrubbed architectural SVG schematics: the active emerald vector
 * pathway continuously traces and rotates in direct proportion to scroll depth.
 */
export const ProjectDiagram: React.FC<ProjectDiagramProps> = ({ variant }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 95%', 'center 42%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
  });

  const pathLength = useTransform(smoothProgress, [0, 1], [0.08, 1]);
  const rotateDiamond = useTransform(smoothProgress, [0, 1], [0, 135]);
  const diagramY = useTransform(smoothProgress, [0, 1], [10, -4]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-44 bg-[#0B0E0D] bg-arch-grid-fine overflow-hidden border-b border-white/[0.07] flex items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,230,118,0.09),transparent_70%)]"
      />
      <motion.div
        style={reducedMotion ? undefined : { y: diagramY }}
        className="relative z-10 will-change-transform"
      >
        {variant === 'neural-graph' && (
          <svg viewBox="0 0 320 140" fill="none" className="w-64 h-32" aria-hidden="true">
            <g stroke="rgba(244,246,245,0.2)" strokeWidth="1">
              <line x1="44" y1="32" x2="128" y2="24" />
              <line x1="44" y1="32" x2="128" y2="70" />
              <line x1="44" y1="70" x2="128" y2="24" />
              <line x1="44" y1="70" x2="128" y2="70" />
              <line x1="44" y1="70" x2="128" y2="116" />
              <line x1="44" y1="108" x2="128" y2="70" />
              <line x1="44" y1="108" x2="128" y2="116" />
              <line x1="128" y1="24" x2="212" y2="48" />
              <line x1="128" y1="70" x2="212" y2="48" />
              <line x1="128" y1="70" x2="212" y2="92" />
              <line x1="128" y1="116" x2="212" y2="92" />
              <line x1="212" y1="48" x2="278" y2="70" />
              <line x1="212" y1="92" x2="278" y2="70" />
            </g>
            <motion.path
              d="M44 70L128 70L212 48L278 70"
              stroke="#00E676"
              strokeWidth="2"
              style={reducedMotion ? undefined : { pathLength }}
            />
            {[
              [44, 32], [44, 70], [44, 108],
              [128, 24], [128, 70], [128, 116],
              [212, 48], [212, 92],
              [278, 70],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx === 1 || idx === 4 || idx === 6 || idx === 8 ? 4.8 : 3.2}
                fill={idx === 1 || idx === 4 || idx === 6 || idx === 8 ? '#00E676' : '#131815'}
                stroke={idx === 1 || idx === 4 || idx === 6 || idx === 8 ? '#00E676' : '#9BA5A0'}
                strokeWidth="1.5"
              />
            ))}
          </svg>
        )}

        {variant === 'security-mesh' && (
          <svg viewBox="0 0 320 140" fill="none" className="w-64 h-32" aria-hidden="true">
            <polygon
              points="160,16 218,48 218,96 160,126 102,96 102,48"
              stroke="rgba(244,246,245,0.25)"
              strokeWidth="1.2"
            />
            <motion.path
              d="M160 32L200 54V90L160 110L120 90V54L160 32Z"
              stroke="#00E676"
              strokeWidth="1.8"
              style={reducedMotion ? undefined : { pathLength }}
            />
            <polygon
              points="160,48 182,60 182,84 160,96 138,84 138,60"
              fill="rgba(0,230,118,0.08)"
              stroke="rgba(0,230,118,0.45)"
              strokeWidth="1"
            />
            <line x1="48" y1="72" x2="102" y2="72" stroke="rgba(244,246,245,0.24)" strokeDasharray="3 3" />
            <line x1="218" y1="72" x2="272" y2="72" stroke="rgba(244,246,245,0.24)" strokeDasharray="3 3" />
            <motion.rect
              x="155"
              y="67"
              width="10"
              height="10"
              fill="#00E676"
              style={{
                rotate: reducedMotion ? 45 : rotateDiamond,
                originX: '160px',
                originY: '72px',
              }}
            />
          </svg>
        )}

        {variant === 'algo-tree' && (
          <svg viewBox="0 0 320 140" fill="none" className="w-64 h-32" aria-hidden="true">
            <g stroke="rgba(244,246,245,0.22)" strokeWidth="1.2">
              <line x1="160" y1="24" x2="96" y2="62" />
              <line x1="160" y1="24" x2="224" y2="62" />
              <line x1="96" y1="62" x2="60" y2="108" />
              <line x1="96" y1="62" x2="132" y2="108" />
              <line x1="224" y1="62" x2="188" y2="108" />
              <line x1="224" y1="62" x2="260" y2="108" />
            </g>
            <motion.path
              d="M160 24L224 62L188 108"
              stroke="#00E676"
              strokeWidth="2"
              style={reducedMotion ? undefined : { pathLength }}
            />
            {[
              [160, 24, true],
              [96, 62, false],
              [224, 62, true],
              [60, 108, false],
              [132, 108, false],
              [188, 108, true],
              [260, 108, false],
            ].map(([x, y, active], idx) => (
              <rect
                key={idx}
                x={(x as number) - 8}
                y={(y as number) - 8}
                width="16"
                height="16"
                rx="2"
                fill={active ? '#0B0E0D' : '#131815'}
                stroke={active ? '#00E676' : '#7E8A84'}
                strokeWidth="1.5"
              />
            ))}
          </svg>
        )}

        {variant === 'system-blueprint' && (
          <svg viewBox="0 0 320 140" fill="none" className="w-64 h-32" aria-hidden="true">
            <rect x="44" y="28" width="76" height="40" rx="3" stroke="rgba(244,246,245,0.3)" strokeWidth="1.2" />
            <rect
              x="122"
              y="50"
              width="76"
              height="40"
              rx="3"
              stroke="#00E676"
              strokeWidth="1.5"
              fill="rgba(0,230,118,0.06)"
            />
            <rect x="200" y="72" width="76" height="40" rx="3" stroke="rgba(244,246,245,0.3)" strokeWidth="1.2" />
            <motion.path
              d="M120 48H160V50M198 70H238V72"
              stroke="#00E676"
              strokeWidth="1.8"
              style={reducedMotion ? undefined : { pathLength }}
            />
            <line x1="56" y1="42" x2="102" y2="42" stroke="rgba(244,246,245,0.3)" strokeWidth="1.2" />
            <line x1="56" y1="52" x2="88" y2="52" stroke="rgba(244,246,245,0.18)" strokeWidth="1.2" />
            <line x1="134" y1="66" x2="184" y2="66" stroke="#00E676" strokeWidth="1.2" />
            <line x1="134" y1="76" x2="168" y2="76" stroke="rgba(0,230,118,0.45)" strokeWidth="1.2" />
            <line x1="212" y1="88" x2="262" y2="88" stroke="rgba(244,246,245,0.3)" strokeWidth="1.2" />
            <line x1="212" y1="98" x2="246" y2="98" stroke="rgba(244,246,245,0.18)" strokeWidth="1.2" />
          </svg>
        )}
      </motion.div>
    </div>
  );
};

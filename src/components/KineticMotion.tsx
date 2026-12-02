import React, { useCallback, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { siteConfig } from '../data/siteConfig';

/**
 * Razor-thin scroll progress indicator pinned to the top viewport edge.
 */
export const ScrollProgressLine: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#00E676] origin-left z-[60] pointer-events-none"
    />
  );
};

interface ScrollSideRailProps {
  activeSection: string;
}

/**
 * Minimal architectural scroll telemetry rail on wide viewports (xl+)
 * showing real-time scroll progress and direct section jump controls.
 */
export const ScrollSideRail: React.FC<ScrollSideRailProps> = ({ activeSection }) => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const thumbTop = useTransform(smoothProgress, [0, 1], ['0%', '100%']);

  const handleJump = (href: string) => {
    const id = href.replace('#', '');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="Page section scroll navigation"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3"
    >
      <div className="relative flex flex-col items-end gap-2.5 pr-3.5">
        {/* Hairline vertical track */}
        <div
          aria-hidden="true"
          className="absolute right-0 top-1 bottom-1 w-[1px] bg-white/[0.12]"
        >
          <motion.span
            style={{ top: thumbTop }}
            className="absolute -left-[1.5px] -translate-y-1/2 w-1 h-4 rounded-full bg-[#00E676]"
          />
        </div>

        {siteConfig.navigation.map((item) => {
          const id = item.href.replace('#', '');
          const isActive = activeSection === id;
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => handleJump(item.href)}
              aria-label={`Scroll to ${item.label}`}
              className="group flex items-center gap-2 py-0.5 cursor-pointer"
            >
              <span
                className={`font-mono text-[10px] tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'opacity-100 text-[#00E676] translate-x-0'
                    : 'opacity-0 group-hover:opacity-100 text-[#9BA5A0] translate-x-1 group-hover:translate-x-0'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block h-[1.5px] transition-all duration-200 ${
                  isActive
                    ? 'w-3.5 bg-[#00E676]'
                    : 'w-1.5 bg-white/25 group-hover:w-3 group-hover:bg-white/60'
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
};

interface ScrollRuleProps {
  className?: string;
}

/**
 * Scroll-scrubbed architectural hairline that draws smoothly left-to-right
 * as the section scrolls into the viewport.
 */
export const ScrollRule: React.FC<ScrollRuleProps> = ({ className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'start 45%'],
  });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
  });

  return (
    <div ref={ref} className={`w-full h-[1px] bg-white/[0.07] overflow-hidden ${className}`}>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: reducedMotion ? 1 : scaleX }}
        className="w-full h-full bg-gradient-to-r from-[#00E676]/70 via-[#00E676]/30 to-transparent origin-left will-change-transform"
      />
    </div>
  );
};

interface ScrollParallaxFrameProps {
  children: React.ReactNode;
  offsetY?: [number, number];
  scaleRange?: [number, number];
  className?: string;
}

/**
 * Scroll-scrubbed parallax container that smoothly shifts vertically
 * and optionally settles scale as it travels through the viewport.
 */
export const ScrollParallaxFrame: React.FC<ScrollParallaxFrameProps> = ({
  children,
  offsetY = [24, -24],
  scaleRange,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  const y = useTransform(smooth, [0, 1], offsetY);
  const scale = useTransform(
    smooth,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], 1, scaleRange[1]] : [1, 1, 1]
  );

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={reducedMotion ? undefined : { y, scale }}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

interface ScrollParallaxImageProps {
  src: string;
  alt: string;
  onError?: () => void;
  className?: string;
}

/**
 * Scroll-scrubbed inner image parallax for media containers (`overflow-hidden`).
 */
export const ScrollParallaxImage: React.FC<ScrollParallaxImageProps> = ({
  src,
  alt,
  onError,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.07, 1.14]);

  return (
    <div ref={ref} className="w-full h-full overflow-hidden">
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={onError}
        style={reducedMotion ? undefined : { y, scale }}
        className={`w-full h-full object-cover object-center will-change-transform ${className}`}
      />
    </div>
  );
};

interface MaskedRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Editorial masked upward slide reveal for display typography.
 */
export const MaskedReveal: React.FC<MaskedRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  // The viewport trigger sits on the clipping wrapper, which is always laid out in
  // place. Observing the inner span instead never fires: it starts translated
  // 105% below the overflow-hidden wrapper, so IntersectionObserver reports it
  // as fully clipped (0% visible) and the heading stays invisible forever.
  return (
    <motion.span
      className={`block overflow-hidden ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.35 }}
    >
      <motion.span
        className="block"
        variants={{
          hidden: { y: '105%', opacity: 0 },
          visible: { y: '0%', opacity: 1 },
        }}
        transition={{
          duration: 0.55,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
};

interface CipherTextProps {
  text: string;
  className?: string;
}

const CIPHER_CHARS = '01ABCDEF#$%<>[]';

/**
 * Cryptographic hover decode micro-animation for monospace labels & URLs.
 */
export const CipherText: React.FC<CipherTextProps> = ({ text, className = '' }) => {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const triggerDecode = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);

    const start = performance.now();
    const duration = 220;

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '.' || ch === '·' || i < lockedCount) {
          next += ch;
        } else {
          next += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(text);
        frameRef.current = null;
      }
    };

    frameRef.current = window.requestAnimationFrame(step);
  }, [text]);

  return (
    <span onMouseEnter={triggerDecode} className={className}>
      {display}
    </span>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * Interactive dark surface card with a subtle pointer-tracking radial sheen.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const background = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(0, 230, 118, 0.09), transparent 72%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl bg-[#101412] border border-white/[0.08] hover:border-[#00E676]/40 transition-colors duration-200 ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      />
      <div className="relative z-20 h-full flex flex-col">{children}</div>
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit';
  className?: string;
}

/**
 * Tactile spring-magnetic button/link that gently leans toward the pointer.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  href,
  target,
  rel,
  type = 'button',
  className = '',
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22 });
  const springY = useSpring(y, { stiffness: 320, damping: 22 });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.14);
    y.set(dy * 0.18);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (href) {
    return (
      <motion.a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ x: springX, y: springY }}
        whileTap={{ scale: 0.97 }}
        className={className}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

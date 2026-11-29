import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { siteConfig } from '../data/siteConfig';
import { AmbientGridCanvas } from './AmbientGridCanvas';
import { CipherText, MagneticButton, MaskedReveal } from './KineticMotion';

interface HeroSectionProps {
  onExploreClick: () => void;
  onJoinClick: () => void;
  onCtfBannerClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClick,
  onJoinClick,
  onCtfBannerClick,
}) => {
  const [imgError, setImgError] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
  });

  // Layered foreground / background scroll choreography
  const textY = useTransform(smoothScroll, [0, 1], [0, -48]);
  const textOpacity = useTransform(smoothScroll, [0, 0.85], [1, 0.25]);
  const frameY = useTransform(smoothScroll, [0, 1], [0, 38]);
  const mediaScale = useTransform(smoothScroll, [0, 1], [1.02, 1.14]);
  const scrollHintOpacity = useTransform(smoothScroll, [0, 0.2], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 bg-[#080A09] overflow-hidden border-b border-white/[0.07]"
    >
      <AmbientGridCanvas />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 right-0 w-[640px] h-[480px] bg-[radial-gradient(ellipse_at_center,rgba(0,230,118,0.09),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#080A09] to-transparent"
      />

      <div className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Lifts gently on scroll exit */}
          <motion.div
            style={reducedMotion ? undefined : { y: textY, opacity: textOpacity }}
            className="lg:col-span-6 flex flex-col justify-center will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#9BA5A0] tracking-wider mb-5"
            >
              <span>Uzbekistan</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <CipherText text="cyberstan.uz" className="text-[#00E676]" />
              <span aria-hidden="true" className="text-white/25">/</span>
              <button
                type="button"
                onClick={onCtfBannerClick}
                className="inline-flex items-center gap-1 text-[#F4F6F5] hover:text-[#00E676] transition-colors cursor-pointer"
              >
                <span>Upcoming: CyberStan CTF 1.0</span>
                <ArrowRight className="w-3 h-3 text-[#00E676]" />
              </button>
            </motion.div>

            <h1 className="font-display font-bold tracking-tight text-[#F4F6F5] leading-[1.02] text-[clamp(2.5rem,4.7vw,4.15rem)]">
              <MaskedReveal delay={0.04}>BUILD. LEARN.</MaskedReveal>
              <MaskedReveal delay={0.12}>
                COMPETE. <span className="text-[#00E676]">INNOVATE.</span>
              </MaskedReveal>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-base sm:text-lg text-[#A7B1AC] leading-relaxed max-w-[46ch]"
            >
              {siteConfig.brand.heroDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <MagneticButton
                onClick={onExploreClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore CyberStan</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                onClick={onJoinClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-medium text-[#F4F6F5] bg-[#131815]/90 border border-white/[0.12] rounded-md hover:border-[#00E676]/50 hover:bg-[#181E1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Join the Community</span>
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.38 }}
              className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[#8D9892]"
            >
              <CipherText text="01 AI" className="hover:text-[#F4F6F5] transition-colors cursor-default" />
              <span aria-hidden="true" className="text-white/20">/</span>
              <CipherText text="02 Security" className="hover:text-[#F4F6F5] transition-colors cursor-default" />
              <span aria-hidden="true" className="text-white/20">/</span>
              <CipherText text="03 Algorithms" className="hover:text-[#F4F6F5] transition-colors cursor-default" />
              <span aria-hidden="true" className="text-white/20">/</span>
              <CipherText text="04 Innovation" className="hover:text-[#F4F6F5] transition-colors cursor-default" />
            </motion.div>
          </motion.div>

          {/* Right Column: Counter-drifting Parallax Obsidian Nexus */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={reducedMotion ? undefined : { y: frameY }}
            className="lg:col-span-6 flex will-change-transform"
          >
            <div className="relative w-full min-h-[320px] sm:min-h-[400px] lg:h-full rounded-xl overflow-hidden bg-[#0E1210] border border-white/[0.09]">
              {!imgError ? (
                <motion.img
                  src={siteConfig.heroVisual.imageSrc}
                  alt={siteConfig.heroVisual.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  style={reducedMotion ? undefined : { scale: mediaScale }}
                  className="w-full h-full object-cover object-center will-change-transform"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 bg-[#0E1210] bg-arch-grid-fine">
                  <svg viewBox="0 0 180 180" fill="none" className="w-36 h-36" aria-hidden="true">
                    <polygon points="90,14 156,52 156,128 90,166 24,128 24,52" stroke="rgba(244,246,245,0.28)" strokeWidth="1.2" />
                    <polygon points="90,38 134,64 134,116 90,142 46,116 46,64" stroke="#00E676" strokeWidth="1.5" />
                  </svg>
                </div>
              )}

              <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-3 h-3 border-t border-l border-[#00E676]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-3 h-3 border-t border-r border-white/25" />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#080A09]/92 via-[#080A09]/40 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#C6CFCB]">
                  Ecosystem Portals
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <a
                    href={siteConfig.links.aiPlatform}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#D6DFDA] hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                  >
                    <CipherText text="ai.cyberstan.uz" />
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <a
                    href={siteConfig.links.ctfPlatform}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#00E676] hover:text-[#34F596] transition-colors whitespace-nowrap shrink-0"
                  >
                    <CipherText text="ctf.cyberstan.uz" />
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <a
                    href={siteConfig.links.cpPlatform}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#D6DFDA] hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                  >
                    <CipherText text="cp.cyberstan.uz" />
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Cue that dissolves smoothly on initial scroll */}
        <motion.div
          style={reducedMotion ? undefined : { opacity: scrollHintOpacity }}
          className="mt-12 flex justify-center lg:justify-start"
        >
          <button
            type="button"
            onClick={() =>
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#68736D] hover:text-[#00E676] transition-colors cursor-pointer"
          >
            <motion.span
              animate={reducedMotion ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#00E676]" />
            </motion.span>
            <span>Scroll to explore</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
};

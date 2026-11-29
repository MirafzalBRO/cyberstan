import React, { useRef } from 'react';
import { ArrowUpRight, Terminal } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ctfPlatformConfig } from '../data/community';
import { siteConfig } from '../data/siteConfig';
import { CipherText, MagneticButton, MaskedReveal } from './KineticMotion';

export const CtfPlatformSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 95%', 'center 55%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
  });

  const cardScale = useTransform(smooth, [0, 1], [0.94, 1]);
  const cardY = useTransform(smooth, [0, 1], [36, 0]);
  const cardOpacity = useTransform(smooth, [0, 0.7], [0.45, 1]);
  const glowX = useTransform(smooth, [0, 1], [60, -20]);

  return (
    <section
      aria-labelledby="ctf-platform-heading"
      className="py-16 lg:py-24 bg-[#0B0E0D] border-b border-white/[0.07] overflow-hidden"
    >
      <div ref={containerRef} className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { scale: cardScale, y: cardY, opacity: cardOpacity }
          }
          className="rounded-2xl bg-[#101412] border border-white/[0.09] p-7 sm:p-10 lg:p-12 overflow-hidden relative will-change-transform"
        >
          <motion.div
            aria-hidden="true"
            style={reducedMotion ? undefined : { x: glowX }}
            className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 bg-[radial-gradient(circle,rgba(0,230,118,0.11),transparent_68%)] will-change-transform"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Minimal Overview */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#00E676] mb-3">
                Standalone CTF Infrastructure
              </p>

              <h2
                id="ctf-platform-heading"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.12]"
              >
                <MaskedReveal>
                  <CipherText
                    text={ctfPlatformConfig.subdomain}
                    className="font-mono text-[#00E676]"
                  />
                </MaskedReveal>
              </h2>

              <p className="mt-4 text-sm sm:text-base text-[#9BA5A0] max-w-[44ch] leading-relaxed">
                Dedicated Capture The Flag product decoupled from the main community
                site and architected for CTFd integration.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton
                  href={ctfPlatformConfig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors whitespace-nowrap shrink-0"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Open CTF Portal</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>

                <a
                  href={siteConfig.links.aiPlatform}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] font-mono text-xs text-[#C6CFCB] bg-[#0B0E0D] border border-white/[0.1] rounded-md hover:border-[#00E676]/50 hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                >
                  <CipherText text="ai.cyberstan.uz" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <a
                  href={siteConfig.links.cpPlatform}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] font-mono text-xs text-[#C6CFCB] bg-[#0B0E0D] border border-white/[0.1] rounded-md hover:border-[#00E676]/50 hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                >
                  <CipherText text="cp.cyberstan.uz" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Animated Architectural Signal-Flow Schematic */}
            <div className="lg:col-span-6">
              <div className="rounded-xl bg-[#080A09] bg-arch-grid-fine border border-white/[0.08] p-6 sm:p-7">
                <svg
                  viewBox="0 0 460 132"
                  fill="none"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Decoupled architecture linking cyberstan.uz to ctf.cyberstan.uz powered by CTFd"
                >
                  <line x1="126" y1="66" x2="188" y2="66" stroke="rgba(244,246,245,0.18)" strokeWidth="1.5" />
                  <line x1="272" y1="66" x2="334" y2="66" stroke="rgba(244,246,245,0.18)" strokeWidth="1.5" />

                  <motion.line
                    x1="126"
                    y1="66"
                    x2="188"
                    y2="66"
                    stroke="#00E676"
                    strokeWidth="2"
                    strokeDasharray="16 56"
                    animate={reducedMotion ? undefined : { strokeDashoffset: [72, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.line
                    x1="272"
                    y1="66"
                    x2="334"
                    y2="66"
                    stroke="#00E676"
                    strokeWidth="2"
                    strokeDasharray="16 56"
                    animate={reducedMotion ? undefined : { strokeDashoffset: [72, 0] }}
                    transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'linear' }}
                  />

                  <rect x="10" y="34" width="116" height="64" rx="6" fill="#101412" stroke="rgba(244,246,245,0.22)" strokeWidth="1.2" />
                  <text x="68" y="62" textAnchor="middle" fill="#F4F6F5" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    cyberstan.uz
                  </text>
                  <text x="68" y="80" textAnchor="middle" fill="#7E8983" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                    Main Hub
                  </text>

                  <rect x="188" y="42" width="84" height="48" rx="6" fill="#101412" stroke="rgba(0,230,118,0.45)" strokeWidth="1.2" />
                  <text x="230" y="64" textAnchor="middle" fill="#00E676" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    CTFd Ready
                  </text>
                  <text x="230" y="79" textAnchor="middle" fill="#7E8983" fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif">
                    Isolated
                  </text>

                  <rect x="334" y="34" width="116" height="64" rx="6" fill="#0F1914" stroke="#00E676" strokeWidth="1.4" />
                  <text x="392" y="62" textAnchor="middle" fill="#00E676" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                    ctf.cyberstan.uz
                  </text>
                  <text x="392" y="80" textAnchor="middle" fill="#C6CFCB" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                    CTF Engine
                  </text>
                </svg>

                <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#7E8983]">
                  <span>Standalone Subdomain</span>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <span>Containerized Labs</span>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <span>Live Scoreboards</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

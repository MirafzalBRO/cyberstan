import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { aboutPrinciples, communityStats } from '../data/community';
import {
  CipherText,
  MaskedReveal,
  ScrollParallaxFrame,
  ScrollRule,
  SpotlightCard,
} from './KineticMotion';

const RIBBON_TOP = [
  'Artificial Intelligence',
  'Cybersecurity',
  'Competitive Programming',
  'Hackathons',
  'Open Source',
  'Uzbekistan',
];

const RIBBON_BOTTOM = [
  'Build Together',
  'Capture The Flag',
  'Algorithms',
  'Machine Learning',
  'Student Innovation',
  'cyberstan.uz',
];

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
  });

  // Counter-moving kinetic ribbons tied to scroll position
  const ribbonTopX = useTransform(smoothScroll, [0, 1], ['6%', '-18%']);
  const ribbonBottomX = useTransform(smoothScroll, [0, 1], ['-16%', '8%']);

  // Vertical emerald progress spine scrubbing down the 5 principles
  const { scrollYProgress: spineProgress } = useScroll({
    target: spineRef,
    offset: ['start 80%', 'end 55%'],
  });
  const spineScaleY = useSpring(spineProgress, {
    stiffness: 180,
    damping: 30,
  });

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-20 lg:py-28 bg-[#0B0E0D] border-b border-white/[0.07] overflow-hidden"
    >
      {/* Dual Counter-Scrolling Kinetic Ribbons */}
      <div className="mb-16 lg:mb-20 border-y border-white/[0.06] py-3 space-y-2.5 overflow-hidden select-none">
        <motion.div
          style={reducedMotion ? undefined : { x: ribbonTopX }}
          className="flex items-center gap-8 whitespace-nowrap will-change-transform"
        >
          {[...RIBBON_TOP, ...RIBBON_TOP].map((word, idx) => (
            <span
              key={`top-${word}-${idx}`}
              className="inline-flex items-center gap-8 font-mono text-xs tracking-widest text-[#7E8983]"
            >
              <span className={idx % 2 === 0 ? 'text-[#D6DFDA]' : ''}>{word}</span>
              <span aria-hidden="true" className="text-[#00E676]/55">/</span>
            </span>
          ))}
        </motion.div>

        <motion.div
          style={reducedMotion ? undefined : { x: ribbonBottomX }}
          className="flex items-center gap-8 whitespace-nowrap will-change-transform"
        >
          {[...RIBBON_BOTTOM, ...RIBBON_BOTTOM].map((word, idx) => (
            <span
              key={`bot-${word}-${idx}`}
              className="inline-flex items-center gap-8 font-mono text-[11px] tracking-widest text-[#5F6A64]"
            >
              <span className={idx % 3 === 1 ? 'text-[#00E676]/80' : ''}>{word}</span>
              <span aria-hidden="true" className="text-white/15">·</span>
            </span>
          ))}
        </motion.div>
      </div>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column */}
          <ScrollParallaxFrame offsetY={[18, -14]} className="lg:col-span-5">
            <p className="font-mono text-xs text-[#00E676] mb-4">About</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]">
              <MaskedReveal>More Than a Community.</MaskedReveal>
              <MaskedReveal delay={0.08}>An Ecosystem.</MaskedReveal>
            </h2>
            <p className="mt-5 text-base text-[#9BA5A0] leading-relaxed max-w-[40ch]">
              Connecting students through hands-on engineering, competitions, and
              collaborative projects.
            </p>
          </ScrollParallaxFrame>

          {/* Right Column: Scroll-Scrubbed Vertical Progress Spine + Principles */}
          <div ref={spineRef} className="lg:col-span-7 relative pl-6 sm:pl-8">
            {/* Scroll-scrubbed track */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/[0.08]"
            >
              <motion.div
                style={{ scaleY: reducedMotion ? 1 : spineScaleY }}
                className="w-full h-full bg-[#00E676] origin-top will-change-transform"
              />
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {aboutPrinciples.map((item, idx) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.45 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative py-5 grid grid-cols-12 gap-4 items-center transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#00E676] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                  />
                  <span className="col-span-2 sm:col-span-1 font-mono text-xs text-[#00E676] tabular-nums self-start pt-1">
                    <CipherText text={item.index} />
                  </span>
                  <div className="col-span-10 sm:col-span-11 group-hover:translate-x-1.5 transition-all duration-200">
                    <h3 className="font-display text-lg sm:text-xl font-medium text-[#D6DFDA] group-hover:text-[#F4F6F5]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#8D9892] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <ScrollRule className="mt-16 mb-12" />

        {/* Differential Scroll-Parallax Statistics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {communityStats.map((stat, idx) => (
            <ScrollParallaxFrame
              key={stat.id}
              offsetY={idx % 2 === 0 ? [18, -10] : [32, -18]}
            >
              <SpotlightCard className="p-5 sm:p-6">
                <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F6F5] tabular-nums">
                  <CipherText text={stat.value} />
                </p>
                <p className="mt-3 text-xs sm:text-sm font-medium text-[#9BA5A0]">
                  {stat.label}
                </p>
                {stat.note && (
                  <p className="mt-1 font-mono text-[11px] text-[#68736D]">
                    {stat.note}
                  </p>
                )}
              </SpotlightCard>
            </ScrollParallaxFrame>
          ))}
        </div>
      </div>
    </section>
  );
};

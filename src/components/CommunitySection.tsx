import React from 'react';
import { User } from 'lucide-react';
import { motion } from 'motion/react';
import { communityPillars, teamProfiles } from '../data/community';
import {
  CipherText,
  MaskedReveal,
  ScrollParallaxFrame,
  ScrollRule,
  SpotlightCard,
} from './KineticMotion';

export const CommunitySection: React.FC = () => {
  return (
    <section
      id="community"
      className="py-20 lg:py-28 bg-[#080A09] border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="mb-6">
          <p className="font-mono text-xs text-[#00E676] mb-3">Community</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]">
            <MaskedReveal>A Community That Builds Together.</MaskedReveal>
          </h2>
        </div>

        <ScrollRule className="mb-10" />

        {/* 6-Pillar Grid with 3-Column Differential Scroll Depth */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {communityPillars.map((pillar, idx) => {
            const col = idx % 3;
            const offsetY: [number, number] =
              col === 0 ? [16, -10] : col === 1 ? [30, -18] : [22, -14];

            return (
              <ScrollParallaxFrame key={pillar.title} offsetY={offsetY}>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: col * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="h-full"
                >
                  <SpotlightCard className="p-6 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-3">
                        <h3 className="font-display text-lg font-semibold text-[#F4F6F5] capitalize">
                          {pillar.title}
                        </h3>
                        <CipherText
                          text={String(idx + 1).padStart(2, '0')}
                          className="font-mono text-xs text-[#00E676] tabular-nums"
                        />
                      </div>
                      <p className="text-xs sm:text-sm text-[#9BA5A0] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </motion.div>
              </ScrollParallaxFrame>
            );
          })}
        </div>

        {/* Compact Editable Team Slots with Scroll Cascade */}
        <div className="mt-16 pt-14 border-t border-white/[0.08]">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs text-[#00E676] mb-2">Organizers</p>
              <h3 className="font-display text-2xl font-semibold text-[#F4F6F5] tracking-tight">
                <MaskedReveal>Core Team</MaskedReveal>
              </h3>
            </div>
            <span className="font-mono text-xs text-[#68736D]">
              Editable Profiles
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl">
            {teamProfiles.map((member, idx) => (
              <ScrollParallaxFrame
                key={member.id}
                offsetY={idx % 2 === 0 ? [18, -10] : [32, -18]}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.42, delay: idx * 0.06 }}
                  className="h-full"
                >
                  <SpotlightCard className="p-5 h-full">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-lg bg-[#0B0E0D] border border-white/[0.09] flex items-center justify-center text-[#68736D] group-hover:text-[#00E676] group-hover:border-[#00E676]/35 transition-colors">
                        <User className="w-5 h-5" />
                      </div>
                      <CipherText
                        text={member.slotCode}
                        className="font-mono text-[11px] text-[#68736D]"
                      />
                    </div>

                    <h4 className="font-display text-base font-semibold text-[#F4F6F5]">
                      {member.name.replace(' [Editable Profile]', '')}
                    </h4>
                    <p className="mt-1 text-xs text-[#9BA5A0]">{member.role}</p>
                    {member.bio && (
                      <p className="mt-2 text-xs text-[#7E8983] leading-relaxed">
                        {member.bio}
                      </p>
                    )}
                    <p className="mt-3 font-mono text-[11px] text-[#00E676]">
                      {member.domain}
                    </p>
                  </SpotlightCard>
                </motion.div>
              </ScrollParallaxFrame>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

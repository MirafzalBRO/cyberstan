import React from 'react';
import { ArrowUpRight, Mail, MapPin, Send } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import {
  MagneticButton,
  MaskedReveal,
  ScrollParallaxFrame,
} from './KineticMotion';

export const JoinSection: React.FC = () => {
  return (
    <section
      id="contact"
      className="py-20 lg:py-28 bg-[#0B0E0D] bg-arch-grid border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div id="join" className="scroll-mt-24 max-w-3xl">
          <ScrollParallaxFrame offsetY={[22, -12]}>
            <p className="font-mono text-xs text-[#00E676] mb-4">Join CyberStan</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-[#F4F6F5] leading-[1.08]">
              <MaskedReveal>Your Next Chapter in</MaskedReveal>
              <MaskedReveal delay={0.08}>Technology Starts Here.</MaskedReveal>
            </h2>

            <p className="mt-5 text-base sm:text-lg text-[#A7B1AC] leading-relaxed max-w-[48ch]">
              Whether you&apos;re interested in AI, cybersecurity, competitive
              programming, or building innovative projects, there&apos;s a place
              for you at CyberStan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticButton
                href={siteConfig.links.telegramChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Join Our Community</span>
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                href={siteConfig.links.telegramChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-medium text-[#F4F6F5] bg-[#131815] border border-white/[0.12] rounded-md hover:border-[#00E676]/50 hover:bg-[#181E1B] transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4 text-[#00E676]" />
                <span>Follow Us on Telegram</span>
              </MagneticButton>
            </div>

            <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-mono text-[#9BA5A0]">
              {siteConfig.links.contactEmails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 hover:text-[#00E676] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#00E676]" />
                  <span>{email}</span>
                </a>
              ))}
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#00E676]" />
                <span>{siteConfig.brand.location}</span>
              </span>
            </div>
          </ScrollParallaxFrame>
        </div>
      </div>
    </section>
  );
};

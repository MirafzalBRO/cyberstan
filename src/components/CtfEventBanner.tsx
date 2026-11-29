import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { CTF_TRACKS, ctfEventConfig } from '../data/ctfEvent';
import { siteConfig } from '../data/siteConfig';
import { CipherText, MagneticButton, MaskedReveal } from './KineticMotion';

interface CtfEventBannerProps {
  onRegisterClick: () => void;
}

interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  started: boolean;
}

function computeCountdown(targetIso: string): CountdownState {
  const diffMs = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', started: true };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    started: false,
  };
}

export const CtfEventBanner: React.FC<CtfEventBannerProps> = ({
  onRegisterClick,
}) => {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(ctfEventConfig.targetIsoDate)
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(ctfEventConfig.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const countdownItems = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <section
      id="ctf-event"
      aria-labelledby="ctf-banner-heading"
      className="py-14 lg:py-20 bg-[#0B0E0D] border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-2xl bg-[#101412] border border-white/[0.09] overflow-hidden"
        >
          {/* Subtle top-right emerald light wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 bg-[radial-gradient(circle,rgba(0,230,118,0.11),transparent_68%)]"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left 7 columns: Editorial Event Announcement + Countdown + CTA */}
            <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#9BA5A0]">
                  <span className="text-[#00E676] font-medium">
                    {ctfEventConfig.edition}
                  </span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span>{ctfEventConfig.dateLabel}</span>
                  <span aria-hidden="true" className="text-white/25">/</span>
                  <span>{ctfEventConfig.duration}</span>
                </div>

                <h2
                  id="ctf-banner-heading"
                  className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-bold tracking-tight text-[#F4F6F5] leading-[1.05]"
                >
                  <MaskedReveal>
                    CyberStan <span className="text-[#00E676]">CTF 1.0</span>
                  </MaskedReveal>
                </h2>

                <p className="mt-4 text-sm sm:text-base text-[#A7B1AC] leading-relaxed max-w-[54ch]">
                  {ctfEventConfig.summary}
                </p>

                {/* Key Event Details Strip */}
                <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#C6CFCB]">
                  <div className="flex items-center gap-1.5">
                    <dt className="text-[#7E8983]">Venue:</dt>
                    <dd className="text-[#F4F6F5]">{ctfEventConfig.venue}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-[#7E8983]">Registration Deadline:</dt>
                    <dd className="text-[#00E676]">
                      {ctfEventConfig.registrationDeadlineLabel}
                    </dd>
                  </div>
                </dl>

                {/* Live Tabular Countdown */}
                <div className="mt-6 grid grid-cols-4 gap-3 sm:gap-4 max-w-md">
                  {countdownItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg bg-[#080A09] border border-white/[0.08] px-3 py-3 text-center"
                    >
                      <div className="font-mono text-xl sm:text-2xl font-semibold text-[#F4F6F5] tabular-nums leading-none">
                        {item.value}
                      </div>
                      <div className="mt-1.5 font-mono text-[11px] text-[#7E8983]">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unboxed Category Metadata */}
                <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-[#8D9892]">
                  {CTF_TRACKS.map((track, index) => (
                    <React.Fragment key={track}>
                      <span className="text-[#C6CFCB]">{track}</span>
                      {index < CTF_TRACKS.length - 1 && (
                        <span aria-hidden="true" className="text-white/20">/</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <MagneticButton
                  onClick={onRegisterClick}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Register for CTF 1.0</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>

                <a
                  href={siteConfig.links.ctfPlatform}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] font-mono text-xs text-[#C6CFCB] hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                >
                  <CipherText text="ctf.cyberstan.uz" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right 5 columns: Full-bleed Architectural Obsidian Visual */}
            <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#080A09]">
              {!imgError ? (
                <img
                  src={ctfEventConfig.bannerImageSrc}
                  alt={ctfEventConfig.bannerImageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 bg-[#0B0E0D] bg-arch-grid-fine">
                  <svg
                    viewBox="0 0 180 180"
                    fill="none"
                    className="w-32 h-32"
                    aria-hidden="true"
                  >
                    <rect
                      x="32"
                      y="32"
                      width="116"
                      height="116"
                      stroke="rgba(244,246,245,0.22)"
                      strokeWidth="1.2"
                    />
                    <polygon
                      points="90,22 152,90 90,158 28,90"
                      stroke="#00E676"
                      strokeWidth="1.4"
                    />
                  </svg>
                </div>
              )}

              {/* Subtle architectural corner markers */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 w-3 h-3 border-t border-l border-[#00E676]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-4 w-3 h-3 border-t border-r border-white/25"
              />

              {/* Measured scrim for crisp metadata contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080A09]/95 via-[#080A09]/55 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#D6DFDA]">
                  <span>{ctfEventConfig.venue}</span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span>{ctfEventConfig.duration}</span>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span className="text-[#00E676]">{ctfEventConfig.entryFee}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

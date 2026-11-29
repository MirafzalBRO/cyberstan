import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { domainsData, type DomainItem } from '../data/domains';
import { DomainEmblem } from './ProjectDiagram';
import { DetailModal } from './DetailModal';
import {
  CipherText,
  MaskedReveal,
  ScrollParallaxFrame,
  ScrollParallaxImage,
  ScrollRule,
  SpotlightCard,
} from './KineticMotion';

interface DomainsSectionProps {
  onSelectDomainForEvents?: (domainId: DomainItem['id']) => void;
}

export const DomainsSection: React.FC<DomainsSectionProps> = ({
  onSelectDomainForEvents,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<DomainItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="domains"
      className="py-20 lg:py-28 bg-[#080A09] border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {/* Header + Scroll-Scrubbed Hairline */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs text-[#00E676] mb-3">Our Domains</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]">
              <MaskedReveal>Four Core Disciplines.</MaskedReveal>
            </h2>
          </div>
          <p className="font-mono text-xs text-[#7E8983]">
            AI · Security · CP · Innovation
          </p>
        </div>

        <ScrollRule className="mb-12" />

        {/* 2x2 Asymmetric Scroll-Parallax Domain Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {domainsData.map((domain, idx) => {
            const isRightCol = idx % 2 === 1;
            return (
              <ScrollParallaxFrame
                key={domain.id}
                offsetY={isRightCol ? [44, -22] : [18, -12]}
                scaleRange={[0.97, 0.99]}
                className={isRightCol ? 'md:mt-6' : ''}
              >
                <SpotlightCard className="h-full">
                  {/* Inner Scroll-Parallax Studio Sculpture */}
                  <div className="relative h-56 sm:h-60 bg-[#0B0E0D] overflow-hidden border-b border-white/[0.07]">
                    {!failedImages[domain.id] ? (
                      <ScrollParallaxImage
                        src={domain.imageSrc}
                        alt={domain.imageAlt}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [domain.id]: true }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#0B0E0D] bg-arch-grid-fine">
                        <DomainEmblem domain={domain.id} className="w-12 h-12 text-[#9BA5A0]" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101412] via-[#101412]/25 to-transparent"
                    />

                    <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
                      <CipherText
                        text={domain.index}
                        className="font-mono text-xs font-medium text-[#00E676] tabular-nums bg-[#080A09]/80 backdrop-blur-sm px-2.5 py-1 rounded border border-white/[0.08]"
                      />
                      <div className="w-9 h-9 rounded-lg bg-[#080A09]/80 backdrop-blur-sm border border-white/[0.08] flex items-center justify-center text-[#F4F6F5] transition-transform duration-200 group-hover:scale-105">
                        <DomainEmblem domain={domain.id} className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F4F6F5] tracking-tight">
                        <span className="font-mono text-sm text-[#00E676] mr-2 tabular-nums">
                          {domain.index} —
                        </span>
                        {domain.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-[#9BA5A0] leading-relaxed">
                        {domain.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedDomain(domain)}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#F4F6F5] hover:text-[#00E676] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                      </button>

                      {domain.externalResource && (
                        <a
                          href={domain.externalResource.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-[#9BA5A0] hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0"
                        >
                          <CipherText text={domain.externalResource.subdomain} />
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </ScrollParallaxFrame>
            );
          })}
        </div>
      </div>

      {/* Domain Detail Modal */}
      <DetailModal
        open={Boolean(selectedDomain)}
        onClose={() => setSelectedDomain(null)}
        eyebrow={selectedDomain ? `Domain ${selectedDomain.index}` : undefined}
        title={selectedDomain?.title ?? ''}
      >
        {selectedDomain && (
          <div className="space-y-6">
            <p className="text-sm sm:text-base text-[#C6CFCB] leading-relaxed">
              {selectedDomain.extendedOverview}
            </p>

            <div>
              <h4 className="font-mono text-xs text-[#00E676] mb-3">Focus Areas</h4>
              <ul className="space-y-2 border-t border-white/[0.08] pt-3">
                {selectedDomain.focusAreas.map((area) => (
                  <li key={area} className="text-sm text-[#D6DFDA] flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#00E676]">—</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedDomain.activities && selectedDomain.activities.length > 0 && (
              <div>
                <h4 className="font-mono text-xs text-[#00E676] mb-3">Key Activities</h4>
                <ul className="space-y-2 border-t border-white/[0.08] pt-3">
                  {selectedDomain.activities.map((act) => (
                    <li key={act} className="text-sm text-[#D6DFDA] flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#00E676]">·</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedDomain.recommendedStartingPoint && (
              <div className="rounded-lg bg-[#0B0E0D] border border-white/[0.08] p-4 text-xs sm:text-sm text-[#A7B1AC]">
                <span className="font-mono text-xs text-[#00E676] block mb-1">Recommended Starting Point</span>
                {selectedDomain.recommendedStartingPoint}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onSelectDomainForEvents && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedDomain.id;
                    setSelectedDomain(null);
                    onSelectDomainForEvents(id);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors cursor-pointer"
                >
                  <span>Related Events</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {selectedDomain.externalResource && (
                <a
                  href={selectedDomain.externalResource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[42px] text-sm font-medium text-[#F4F6F5] border border-white/[0.12] rounded-md hover:border-[#00E676]/50 transition-colors"
                >
                  <span>{selectedDomain.externalResource.label}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        )}
      </DetailModal>
    </section>
  );
};

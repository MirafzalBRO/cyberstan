import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  EVENT_CATEGORIES,
  eventsData,
  type EventCategory,
  type EventItem,
  type EventStatus,
} from '../data/events';
import { DomainEmblem } from './ProjectDiagram';
import { DetailModal } from './DetailModal';
import {
  MaskedReveal,
  ScrollParallaxImage,
  ScrollRule,
  SpotlightCard,
} from './KineticMotion';

interface EventsSectionProps {
  externalCategoryFilter?: EventCategory | 'All';
  onResetExternalFilter?: () => void;
}

const STATUS_FILTERS: Array<EventStatus | 'All'> = [
  'All',
  'Upcoming',
  'Ongoing',
  'Completed',
];

export const EventsSection: React.FC<EventsSectionProps> = ({
  externalCategoryFilter,
  onResetExternalFilter,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<EventStatus | 'All'>('All');
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const effectiveCategory = externalCategoryFilter ?? selectedCategory;

  const filteredEvents = useMemo(() => {
    return eventsData.filter((event) => {
      const matchesCat =
        effectiveCategory === 'All' || event.category === effectiveCategory;
      const matchesStatus =
        selectedStatus === 'All' || event.status === selectedStatus;
      return matchesCat && matchesStatus;
    });
  }, [effectiveCategory, selectedStatus]);

  const visibleEvents = showAllEvents ? filteredEvents : filteredEvents.slice(0, 6);

  const handleCategoryChange = (cat: EventCategory | 'All') => {
    if (onResetExternalFilter) onResetExternalFilter();
    setSelectedCategory(cat);
  };

  const getStatusTextClass = (status: EventStatus) => {
    if (status === 'Upcoming') return 'text-[#00E676]';
    if (status === 'Ongoing') return 'text-[#F4F6F5]';
    return 'text-[#7E8983]';
  };

  return (
    <section
      id="events"
      className="py-20 lg:py-28 bg-[#0B0E0D] border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {/* Compact Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-xs text-[#00E676] mb-3">
              Events &amp; Activities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]">
              <MaskedReveal>Compete. Gather. Ship.</MaskedReveal>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter events by status"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#101412] border border-white/[0.08] self-start lg:self-auto"
          >
            {STATUS_FILTERS.map((status) => {
              const active = selectedStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`relative px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#00E676]' : 'text-[#9BA5A0] hover:text-[#F4F6F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="event-status-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#1D2420]"
                    />
                  )}
                  <span className="relative z-10">{status}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter events by category"
          className="flex flex-wrap items-center gap-2 pb-6"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('All')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              effectiveCategory === 'All'
                ? 'bg-[#00E676] text-[#080A09] border-[#00E676] font-semibold'
                : 'bg-[#101412] text-[#9BA5A0] border-white/[0.08] hover:text-[#F4F6F5] hover:border-white/[0.2]'
            }`}
          >
            All
          </button>
          {EVENT_CATEGORIES.map((category) => {
            const active = effectiveCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#00E676] text-[#080A09] border-[#00E676] font-semibold'
                    : 'bg-[#101412] text-[#9BA5A0] border-white/[0.08] hover:text-[#F4F6F5] hover:border-white/[0.2]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <ScrollRule className="mb-8" />

        {/* Spring-Animated Reflow & Scroll-Entrance Event Grid */}
        {visibleEvents.length === 0 ? (
          <div className="p-10 rounded-xl bg-[#101412] border border-white/[0.08] text-center">
            <p className="text-sm text-[#9BA5A0]">No events match this filter.</p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange('All');
                setSelectedStatus('All');
              }}
              className="mt-4 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#181E1B] text-[#F4F6F5] border border-white/[0.12] rounded-md hover:border-[#00E676]/50 transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {visibleEvents.map((event, idx) => (
                <motion.div
                  key={event.id}
                  layout
                  initial={{ opacity: 0, y: 26, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.42,
                    delay: (idx % 3) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <SpotlightCard className="h-full">
                    <div className="relative h-36 bg-[#080A09] border-b border-white/[0.07] overflow-hidden">
                      {event.imageSrc && !failedImages[event.id] ? (
                        <ScrollParallaxImage
                          src={event.imageSrc}
                          alt={event.title}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [event.id]: true }))
                          }
                          className="opacity-78 group-hover:opacity-95 transition-opacity duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#0B0E0D] bg-arch-grid-fine">
                          <DomainEmblem domain={event.domain} className="w-9 h-9 text-[#68736D]" />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101412] via-[#101412]/25 to-transparent"
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#8D9892]">
                          <span className={getStatusTextClass(event.status)}>
                            {event.status}
                          </span>
                          <span aria-hidden="true" className="text-white/20">·</span>
                          <span>{event.category}</span>
                        </div>

                        <h3 className="mt-2.5 font-display text-lg font-semibold text-[#F4F6F5] leading-snug">
                          {event.title.replace(' [Editable Event Slot]', '')}
                        </h3>

                        <p className="mt-2 font-mono text-xs text-[#7E8983]">
                          {event.dateLabel} <span aria-hidden="true" className="mx-1 text-white/20">/</span> {event.location}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setActiveEvent(event)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F6F5] hover:text-[#00E676] transition-colors cursor-pointer"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                        </button>
                        {event.isPlaceholder && (
                          <span className="font-mono text-[11px] text-[#5F6A64]">
                            Editable Slot
                          </span>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Footer Action */}
        <div className="mt-10 flex items-center justify-between gap-4 pt-6 border-t border-white/[0.07]">
          <p className="font-mono text-xs text-[#7E8983] tabular-nums">
            {visibleEvents.length} / {filteredEvents.length}
          </p>

          <button
            type="button"
            onClick={() => {
              if (!showAllEvents && filteredEvents.length <= 6) {
                handleCategoryChange('All');
                setSelectedStatus('All');
                setShowAllEvents(true);
              } else {
                setShowAllEvents((prev) => !prev);
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-semibold text-[#F4F6F5] bg-[#131815] border border-white/[0.12] rounded-md hover:border-[#00E676]/50 hover:text-[#00E676] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{showAllEvents ? 'Show Less' : 'View All Events'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Event Details Modal */}
      <DetailModal
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        eyebrow={
          activeEvent
            ? `${activeEvent.category} · ${activeEvent.status}`
            : undefined
        }
        title={activeEvent ? activeEvent.title.replace(' [Editable Event Slot]', '') : ''}
      >
        {activeEvent && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[#9BA5A0] pb-4 border-b border-white/[0.08]">
              <span>{activeEvent.dateLabel}</span>
              <span aria-hidden="true" className="text-white/20">/</span>
              <span>{activeEvent.location}</span>
            </div>

            <p className="text-sm sm:text-base text-[#C6CFCB] leading-relaxed">
              {activeEvent.shortDescription}
            </p>

            {activeEvent.details && (
              <p className="text-xs sm:text-sm text-[#9BA5A0] leading-relaxed border-t border-white/[0.08] pt-3">
                {activeEvent.details}
              </p>
            )}

            {activeEvent.registrationHref && (
              <div className="pt-2">
                {activeEvent.registrationHref.startsWith('http') ? (
                  <a
                    href={activeEvent.registrationHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors"
                  >
                    <span>{activeEvent.registrationLabel ?? 'Open Link'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = activeEvent.registrationHref!.replace('#', '');
                      setActiveEvent(null);
                      document
                        .getElementById(targetId)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors cursor-pointer"
                  >
                    <span>{activeEvent.registrationLabel ?? 'Connect'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </section>
  );
};

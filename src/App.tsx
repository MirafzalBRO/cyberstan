import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CtfEventBanner } from './components/CtfEventBanner';
import { CtfRegistrationSection } from './components/CtfRegistrationSection';
import { AboutSection } from './components/AboutSection';
import { DomainsSection } from './components/DomainsSection';
import { EventsSection } from './components/EventsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CtfPlatformSection } from './components/CtfPlatformSection';
import { CommunitySection } from './components/CommunitySection';
import { JoinSection } from './components/JoinSection';
import { Footer } from './components/Footer';
import { ScrollProgressLine, ScrollSideRail } from './components/KineticMotion';
import type { DomainId } from './data/domains';
import type { EventCategory } from './data/events';

const SECTION_IDS = [
  'home',
  'ctf-event',
  'about',
  'domains',
  'events',
  'projects',
  'community',
  'contact',
];

const DOMAIN_TO_EVENT_CATEGORY: Record<DomainId, EventCategory> = {
  ai: 'AI Competitions',
  cybersecurity: 'CTF Competitions',
  'competitive-programming': 'Competitive Programming Contests',
  innovation: 'Hackathons',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [linkedEventCategory, setLinkedEventCategory] = useState<
    EventCategory | undefined
  >(undefined);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -58% 0px',
        threshold: [0.1, 0.3, 0.5],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDomainToEvents = (domainId: DomainId) => {
    setLinkedEventCategory(DOMAIN_TO_EVENT_CATEGORY[domainId]);
    scrollTo('events');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080A09] text-[#F4F6F5]">
        <ScrollProgressLine />
        <ScrollSideRail activeSection={activeSection} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#00E676] focus:text-[#080A09] focus:rounded-md focus:text-sm focus:font-semibold"
        >
          Skip to main content
        </a>

        <Navbar
          activeSection={activeSection}
          onJoinClick={() => scrollTo('ctf-register')}
        />

        <main id="main-content">
          <HeroSection
            onExploreClick={() => scrollTo('domains')}
            onJoinClick={() => scrollTo('contact')}
            onCtfBannerClick={() => scrollTo('ctf-event')}
          />

          <CtfEventBanner onRegisterClick={() => scrollTo('ctf-register')} />

          <CtfRegistrationSection />

          <AboutSection />

          <DomainsSection onSelectDomainForEvents={handleDomainToEvents} />

          <EventsSection
            externalCategoryFilter={linkedEventCategory}
            onResetExternalFilter={() => setLinkedEventCategory(undefined)}
          />

          <ProjectsSection />

          <CtfPlatformSection />

          <CommunitySection />

          <JoinSection />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

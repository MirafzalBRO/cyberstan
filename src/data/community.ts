/**
 * CyberStan Community, Team Profiles, Statistics & CTF Architecture Data
 * ---------------------------------------------------------------------------
 * IMPORTANT: No fabricated names, invented achievements, or fake metrics are
 * used here. Every statistic and organizer profile is an explicit, clearly
 * labeled editable placeholder ready for real CyberStan data.
 */

export interface EcosystemPrinciple {
  index: string;
  title: string;
  description: string;
}

export interface CommunityPillar {
  title: string;
  description: string;
}

export interface TeamMemberProfile {
  id: string;
  slotCode: string;
  name: string;
  role: string;
  domain: string;
  bio: string;
  isPlaceholder: boolean;
  contactUrl?: string;
}

export interface CommunityStat {
  id: string;
  value: string;
  label: string;
  note: string;
}

export const aboutPrinciples: EcosystemPrinciple[] = [
  {
    index: '01',
    title: 'Learning by doing',
    description:
      'Moving past passive theory into labs, codebases, security challenges, and working technical prototypes.',
  },
  {
    index: '02',
    title: 'Community-driven development',
    description:
      'Initiatives, workshops, and open-source tools are proposed, organized, and maintained by students themselves.',
  },
  {
    index: '03',
    title: 'Practical technical experience',
    description:
      'Real-world engineering habits developed through timed competitions, model evaluations, and collaborative shipping.',
  },
  {
    index: '04',
    title: 'Collaboration and knowledge sharing',
    description:
      'Cross-domain study groups, open write-ups, and peer code reviews where every member contributes and grows.',
  },
  {
    index: '05',
    title: 'Building the next generation of technology talent',
    description:
      'Cultivating independent engineers, researchers, and builders across Uzbekistan ready for global technical challenges.',
  },
];

export const communityPillars: CommunityPillar[] = [
  {
    title: 'Community activities',
    description:
      'Regular study circles, weekend build sprints, and open technical gatherings connecting students across universities.',
  },
  {
    title: 'Collaborative learning',
    description:
      'Shared notes, reproducible repositories, and structured domain tracks designed for both newcomers and advanced learners.',
  },
  {
    title: 'Teamwork',
    description:
      'Forming multidisciplinary squads for hackathons, ICPC-style programming rounds, AI benchmarks, and CTF competitions.',
  },
  {
    title: 'Technical discussions',
    description:
      'Focused conversations on system architecture, research papers, defensive security practices, and algorithm optimization.',
  },
  {
    title: 'Peer mentoring',
    description:
      'Experienced student members guiding newer learners through fundamentals, project reviews, and competition preparation.',
  },
  {
    title: 'Community achievements',
    description:
      'Documenting shared milestones, open-source releases, and verified competition outcomes as our ecosystem expands.',
  },
];

/**
 * Editable Organizer & Core Team Profiles
 * Replace placeholder fields with real organizer names, bios, photos, and links.
 */
const allTeamProfiles: TeamMemberProfile[] = [
  {
    id: 'team-sec-01',
    slotCode: 'ORG-01',
    name: 'Cybersecurity Lead [Editable Profile]',
    role: 'Cybersecurity & CTF Organizer',
    domain: 'Cybersecurity',
    bio: 'Editable organizer profile slot for Cybersecurity and ctf.cyberstan.uz operations.',
    isPlaceholder: true,
    contactUrl: '#contact',
  },
  {
    id: 'team-cp-ai-02',
    slotCode: 'ORG-02',
    name: 'CP & AI Lead [Editable Profile]',
    role: 'Competitive Programming & AI Organizer',
    domain: 'CP & AI',
    bio: 'Editable organizer profile slot for Competitive Programming (cp.cyberstan.uz) and Artificial Intelligence (ai.cyberstan.uz).',
    isPlaceholder: true,
    contactUrl: '#contact',
  },
];

/** Published organizer profiles. Template slots (`isPlaceholder: true`) stay hidden until filled in. */
export const teamProfiles: TeamMemberProfile[] = allTeamProfiles.filter(
  (member) => !member.isPlaceholder
);


/**
 * Editable Achievements & Statistics
 */
export const communityStats: CommunityStat[] = [
  {
    id: 'stat-members',
    value: '50+',
    label: 'Community Members',
    note: 'Active student members',
  },
  {
    id: 'stat-events',
    value: '1',
    label: 'Events Organized',
    note: 'Community events held',
  },
  {
    id: 'stat-projects',
    value: '5',
    label: 'Projects Developed',
    note: 'Open-source & student prototypes',
  },
  {
    id: 'stat-competitions',
    value: '1',
    label: 'Competitions Conducted',
    note: 'Community competition rounds',
  },
];

/**
 * Separate CTF Platform Integration Specification
 * Dedicated subdomain architecture planned for CTFd or an independent CTF engine.
 */
export const ctfPlatformConfig = {
  subdomain: 'ctf.cyberstan.uz',
  url: 'https://ctf.cyberstan.uz',
  title: 'Dedicated CTF Platform',
  subtitle: 'Independent Competition Infrastructure',
  description:
    'CyberStan operates its Capture The Flag environment as a separate product on ctf.cyberstan.uz. Keeping competition hosting isolated ensures reliable challenge orchestration, clean scoreboards, and seamless integration with CTFd or custom CTF management engines—while cyberstan.uz remains the broader home for AI, cybersecurity, competitive programming, and innovation.',
  architecturePoints: [
    {
      label: 'Standalone Deployment',
      detail: 'Dedicated subdomain (ctf.cyberstan.uz) decoupled from the primary community web application.',
    },
    {
      label: 'CTFd-Ready Integration',
      detail: 'Engineered to connect cleanly with CTFd or specialized containerized challenge orchestrators.',
    },
    {
      label: 'Focused Scope',
      detail: 'Dedicated to hands-on security challenges, live scoreboards, and post-event write-ups.',
    },
  ],
} as const;

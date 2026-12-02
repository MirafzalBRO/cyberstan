/**
 * CyberStan Events & Activities Data
 * ---------------------------------------------------------------------------
 * IMPORTANT: All items below are clearly marked editable placeholder templates.
 * Replace placeholder titles, dates, locations, and registration links with
 * confirmed CyberStan events as they are scheduled.
 */

import type { DomainId } from './domains';

export type EventCategory =
  | 'CTF Competitions'
  | 'AI Competitions'
  | 'Competitive Programming Contests'
  | 'Hackathons'
  | 'Workshops'
  | 'Technology Meetups'
  | 'Educational Sessions';

export type EventStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  domain: DomainId;
  dateLabel: string;
  location: string;
  status: EventStatus;
  shortDescription: string;
  details: string;
  isPlaceholder: boolean;
  visualType: 'ai' | 'cybersecurity' | 'cp' | 'innovation';
  imageSrc?: string;
  registrationHref?: string;
  registrationLabel?: string;
}

export const EVENT_CATEGORIES: EventCategory[] = [
  'CTF Competitions',
  'AI Competitions',
  'Competitive Programming Contests',
  'Hackathons',
  'Workshops',
  'Technology Meetups',
  'Educational Sessions',
];

const allEvents: EventItem[] = [
  {
    id: 'evt-ctf-1-0',
    title: 'CyberStan CTF 1.0',
    category: 'CTF Competitions',
    domain: 'cybersecurity',
    dateLabel: 'Dec 20, 2026 · 4 Hours',
    location: 'Angren Specialized School',
    status: 'Upcoming',
    shortDescription:
      'Inaugural 4-hour Jeopardy-style Capture The Flag competition hosted at Angren Specialized School across Web, Cryptography, Forensics, Reverse Engineering, Pwn, and OSINT.',
    details:
      'Open to individual (solo) competitors. Registration closes December 18, 2026. Dynamic scoring runs on ctf.cyberstan.uz with check-in instructions sent to registered Telegram handles before kickoff.',
    isPlaceholder: false,
    visualType: 'cybersecurity',
    imageSrc: '/src/assets/images/ctf_event_banner_obsidian_1795971528948.jpg',
    registrationHref: '#ctf-register',
    registrationLabel: 'Register for CTF 1.0',
  },
  {
    id: 'evt-ai-challenge-template',
    title: 'Applied AI & ML Challenge [Editable Event Slot]',
    category: 'AI Competitions',
    domain: 'ai',
    dateLabel: 'Date TBD · Editable',
    location: 'Hybrid · Uzbekistan',
    status: 'Upcoming',
    shortDescription:
      'Placeholder entry for a student machine learning competition focused on practical modeling, evaluation rigor, and reproducible baselines.',
    details:
      'Replace this template when publishing an official AI competition. Include dataset release timing, evaluation metric, team size rules, and submission instructions.',
    isPlaceholder: true,
    visualType: 'ai',
    imageSrc: '/src/assets/images/domain_ai_sculpture_1795803905646.jpg',
    registrationHref: '#contact',
    registrationLabel: 'Request Updates',
  },
  {
    id: 'evt-cp-contest-template',
    title: 'Algorithmic Programming Round [Editable Event Slot]',
    category: 'Competitive Programming Contests',
    domain: 'competitive-programming',
    dateLabel: 'Date TBD · Editable',
    location: 'Online Contest',
    status: 'Ongoing',
    shortDescription:
      'Placeholder entry for a timed algorithmic contest covering data structures, graph theory, and dynamic programming followed by open upsolving.',
    details:
      'Configure this entry with the official judge link, contest duration, scoring format (ICPC or IOI style), and editorial publication schedule.',
    isPlaceholder: true,
    visualType: 'cp',
    imageSrc: '/src/assets/images/domain_cp_geometry_1795803907061.jpg',
    registrationHref: '#contact',
    registrationLabel: 'Join Practice Group',
  },
  {
    id: 'evt-hackathon-template',
    title: 'CyberStan Build Hackathon [Editable Event Slot]',
    category: 'Hackathons',
    domain: 'innovation',
    dateLabel: 'Date TBD · Editable',
    location: 'In-Person · Tashkent / Hybrid',
    status: 'Upcoming',
    shortDescription:
      'Placeholder entry for a multidisciplinary student hackathon bringing AI, security, and software engineers together to ship working prototypes.',
    details:
      'Update this template with confirmed venue details, problem tracks, mentorship schedule, and project demo day timing.',
    isPlaceholder: true,
    visualType: 'innovation',
    imageSrc: '/src/assets/images/domain_innovation_prism_1795803906495.jpg',
    registrationHref: '#contact',
    registrationLabel: 'Register Interest',
  },
  {
    id: 'evt-workshop-template',
    title: 'Hands-On Engineering Workshop [Editable Event Slot]',
    category: 'Workshops',
    domain: 'cybersecurity',
    dateLabel: 'Date TBD · Editable',
    location: 'Campus / Online Session',
    status: 'Upcoming',
    shortDescription:
      'Placeholder entry for a practical lab session covering security fundamentals, ML workflows, or systems programming tools.',
    details:
      'Edit this template to list workshop prerequisites, repository links, speaker name, and live session schedule.',
    isPlaceholder: true,
    visualType: 'cybersecurity',
    registrationHref: '#contact',
    registrationLabel: 'Get Session Link',
  },
  {
    id: 'evt-meetup-template',
    title: 'Student Technology Meetup [Editable Event Slot]',
    category: 'Technology Meetups',
    domain: 'innovation',
    dateLabel: 'Date TBD · Editable',
    location: 'Tashkent · Community Venue',
    status: 'Completed',
    shortDescription:
      'Placeholder entry for an open community gathering with lightning talks, project demos, and peer networking across all four domains.',
    details:
      'Archive completed meetups here with recap links, slide decks, and open callouts for future student speakers.',
    isPlaceholder: true,
    visualType: 'innovation',
    registrationHref: '#contact',
    registrationLabel: 'Propose a Talk',
  },
  {
    id: 'evt-edu-session-template',
    title: 'Foundations Study & Mentoring Session [Editable Event Slot]',
    category: 'Educational Sessions',
    domain: 'ai',
    dateLabel: 'Weekly Schedule · Editable',
    location: 'Online Community Room',
    status: 'Ongoing',
    shortDescription:
      'Placeholder entry for recurring student-led educational sessions covering algorithms, ML math, and security principles.',
    details:
      'Update this slot with recurring study group times, curriculum syllabus links, and mentor office-hour schedules.',
    isPlaceholder: true,
    visualType: 'ai',
    registrationHref: '#contact',
    registrationLabel: 'View Curriculum Updates',
  },
];

/** Published events. Entries with `isPlaceholder: true` are template slots and stay hidden until filled in. */
export const eventsData: EventItem[] = allEvents.filter((event) => !event.isPlaceholder);


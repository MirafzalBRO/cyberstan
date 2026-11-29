/**
 * CyberStan CTF 1.0 — Event Configuration
 * ---------------------------------------------------------------------------
 * Edit schedule, registration deadlines, categories, and platform URL here.
 */

export const CTF_TRACKS = [
  'Web',
  'Cryptography',
  'Forensics',
  'Reverse Engineering',
  'Pwn / Binary',
  'OSINT',
] as const;

export type CtfTrack = (typeof CTF_TRACKS)[number];

export const EXPERIENCE_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const ctfEventConfig = {
  id: 'cyberstan-ctf-1',
  edition: 'Upcoming Flagship Competition',
  title: 'CyberStan CTF 1.0',
  headlineAccent: 'CTF 1.0',
  summary:
    'Inaugural 4-hour Jeopardy-style Capture The Flag competition hosted at Angren Specialized School across Web, Cryptography, Forensics, Reverse Engineering, Pwn, and OSINT.',
  dateLabel: 'December 20, 2026',
  timezoneLabel: 'UTC+5 · Tashkent',
  targetIsoDate: '2026-12-20T09:00:00+05:00',
  registrationDeadlineLabel: 'December 18, 2026',
  registrationDeadlineIso: '2026-12-18T23:59:59+05:00',
  duration: '4 Hours',
  venue: 'Angren Specialized School',
  format: 'In-Person · Angren Specialized School',
  teamPolicy: 'Solo or Teams (2–4 members)',
  entryFee: 'Free Entry',
  bannerImageSrc: '/src/assets/images/ctf_event_banner_obsidian_1795971528948.jpg',
  bannerImageAlt:
    'Dark obsidian cryptographic monolith traced by precision emerald laser coordinates representing CyberStan CTF 1.0',
  briefPoints: [
    {
      label: '01. Venue & Schedule',
      text: 'Hosted on-site at Angren Specialized School on December 20, 2026 for a focused 4-hour Jeopardy CTF sprint powered by ctf.cyberstan.uz.',
    },
    {
      label: '02. Registration Deadline',
      text: 'All solo participants and teams (up to 4 members) must complete registration by December 18, 2026 so seats and portal accounts can be finalized.',
    },
    {
      label: '03. Check-In & Credentials',
      text: 'Bring your Registration Reference ID on event day. Portal credentials and room assignments are sent to registered Telegram handles and emails after the deadline.',
    },
  ],
} as const;

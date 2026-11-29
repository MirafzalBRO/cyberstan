/**
 * CyberStan Site Configuration
 * ---------------------------------------------------------------------------
 * Central configuration file for branding, navigation, configurable external
 * links, social profiles, announcements, and CTF platform integration.
 * Update values here to propagate changes across the entire website.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  id: 'telegram' | 'github' | 'linkedin' | 'instagram' | 'youtube';
  label: string;
  handle: string;
  url: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  label: string;
  message: string;
  actionLabel: string;
  actionHref: string;
}

export const siteConfig = {
  brand: {
    name: 'CyberStan',
    domain: 'cyberstan.uz',
    location: 'Uzbekistan',
    tagline: 'Student-led technology and innovation community in Uzbekistan.',
    heroHeadline: 'BUILD. LEARN. COMPETE. INNOVATE.',
    heroDescription:
      'CyberStan is a student-driven technology community bringing together ambitious minds to explore artificial intelligence, cybersecurity, competitive programming, and innovation.',
    copyrightHolder: 'CyberStan Community',
  },

  navigation: [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Domains', href: '#domains' },
    { label: 'Events', href: '#events' },
    { label: 'Projects', href: '#projects' },
    { label: 'Community', href: '#community' },
    { label: 'Contact', href: '#contact' },
  ] as NavItem[],

  links: {
    joinCommunity: '#join',
    telegramChannel: 'https://t.me/cyberstan_uz', // Configurable: replace with official Telegram URL
    ctfPlatform: 'https://ctf.cyberstan.uz', // Dedicated CTF platform subdomain
    aiPlatform: 'https://ai.cyberstan.uz', // Dedicated AI platform subdomain
    cpPlatform: 'https://cp.cyberstan.uz', // Dedicated Competitive Programming platform subdomain
    contactEmail: 'hello@cyberstan.uz', // Configurable: replace with official community email
    githubOrg: 'https://github.com/cyberstan-uz',
  },

  socials: [
    {
      id: 'telegram',
      label: 'Telegram',
      handle: '@cyberstan_uz',
      url: 'https://t.me/cyberstan_uz',
    },
  ] as SocialLink[],

  /**
   * Editable Community Announcement
   * Toggle `enabled: false` to hide, or edit text and target href at any time.
   */
  announcement: {
    enabled: true,
    label: 'Community Notice',
    message:
      'Open call for student builders, mentors, and domain contributors across Uzbekistan. Edit this announcement in src/data/siteConfig.ts.',
    actionLabel: 'Get Involved',
    actionHref: '#join',
  } as AnnouncementConfig,

  heroVisual: {
    imageSrc: '/src/assets/images/hero_cyberstan_nexus_1795803908855.jpg',
    imageAlt:
      'Architectural dark obsidian and smoked glass geometric nexus representing artificial intelligence, cybersecurity, competitive programming, and innovation at CyberStan',
  },
} as const;

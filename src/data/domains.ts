/**
 * CyberStan Technology Domains Data
 * ---------------------------------------------------------------------------
 * Defines the four core disciplines of the CyberStan ecosystem.
 * Edit focusAreas, activities, or descriptions here without modifying UI code.
 */

export type DomainId = 'ai' | 'cybersecurity' | 'competitive-programming' | 'innovation';

export interface DomainItem {
  id: DomainId;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
  extendedOverview: string;
  imageSrc: string;
  imageAlt: string;
  focusAreas: string[];
  activities: string[];
  recommendedStartingPoint: string;
  externalResource?: {
    subdomain: string;
    label: string;
    href: string;
  };
}

export const domainsData: DomainItem[] = [
  {
    id: 'ai',
    index: '01',
    title: 'Artificial Intelligence',
    shortTitle: 'AI & ML',
    description:
      'Exploring machine learning, artificial intelligence, automation, and intelligent solutions through practical projects and research.',
    extendedOverview:
      'The Artificial Intelligence track brings together students studying statistical learning, deep neural architectures, computer vision, natural language processing, and applied automation. Members collaborate on datasets, open-source tooling, and applied AI prototypes tailored to local and global challenges.',
    imageSrc: '/src/assets/images/domain_ai_sculpture_1795803905646.jpg',
    imageAlt:
      'Layered dark smoked glass neural matrix sculpture with precision obsidian nodes representing Artificial Intelligence',
    focusAreas: [
      'Machine Learning Foundations & Applied Modeling',
      'Natural Language Processing & Multilingual Models',
      'Computer Vision & Multimodal Systems',
      'Intelligent Automation & Research Reading Groups',
    ],
    activities: [
      'Applied AI project sprints and dataset challenges',
      'Paper reading circles and architecture walkthroughs',
      'Hands-on model training and evaluation workshops',
    ],
    recommendedStartingPoint:
      'Join a weekly AI study group or explore tracks on ai.cyberstan.uz.',
    externalResource: {
      subdomain: 'ai.cyberstan.uz',
      label: 'Visit ai.cyberstan.uz',
      href: 'https://ai.cyberstan.uz',
    },
  },
  {
    id: 'cybersecurity',
    index: '02',
    title: 'Cybersecurity',
    shortTitle: 'Cybersecurity',
    description:
      'Developing cybersecurity skills through ethical hacking, CTF competitions, security research, and hands-on challenges.',
    extendedOverview:
      'The Cybersecurity track equips students with practical defensive and offensive engineering habits grounded in ethics and responsible disclosure. Members practice web exploitation, cryptography, binary analysis, forensics, and network defense, complemented by our standalone competition portal at ctf.cyberstan.uz.',
    imageSrc: '/src/assets/images/domain_security_lattice_1795803907812.jpg',
    imageAlt:
      'Interlocking matte titanium cryptographic shields and hexagonal mesh representing Cybersecurity',
    focusAreas: [
      'Ethical Hacking & Web Application Security',
      'Capture The Flag (CTF) Strategy & Write-ups',
      'Cryptography, Forensics & Reverse Engineering',
      'Defensive Architecture & Security Research',
    ],
    activities: [
      'Community Capture The Flag competitions via ctf.cyberstan.uz',
      'Guided vulnerability analysis labs and post-contest debriefs',
      'Responsible security research and tooling seminars',
    ],
    recommendedStartingPoint:
      'Explore beginner labs on ctf.cyberstan.uz and attend an introductory security workshop.',
    externalResource: {
      subdomain: 'ctf.cyberstan.uz',
      label: 'Visit ctf.cyberstan.uz',
      href: 'https://ctf.cyberstan.uz',
    },
  },
  {
    id: 'competitive-programming',
    index: '03',
    title: 'Competitive Programming',
    shortTitle: 'Competitive Programming',
    description:
      'Improving algorithmic thinking, problem-solving, and programming skills through contests and collaborative practice.',
    extendedOverview:
      'The Competitive Programming track builds rigorous analytical fluency across graph theory, dynamic programming, combinatorics, and advanced data structures. Through structured rounds, upsolving sessions, and peer code reviews, students sharpen problem-solving speed and engineering discipline.',
    imageSrc: '/src/assets/images/domain_cp_geometry_1795803907061.jpg',
    imageAlt:
      'Geometric matte black polyhedra and precision algorithmic grid pathways representing Competitive Programming',
    focusAreas: [
      'Data Structures & Complexity Analysis',
      'Graph Algorithms, Dynamic Programming & Number Theory',
      'Timed Contest Strategy & Team Collaboration',
      'Structured Upsolving & Editorial Discussions',
    ],
    activities: [
      'Regular rated practice rounds and ICPC-style team scrimmages',
      'Post-contest algorithmic breakdowns and editorial reviews',
      'Beginner-to-advanced problem-solving bootcamps',
    ],
    recommendedStartingPoint:
      'Join an upcoming community problem-solving round on cp.cyberstan.uz.',
    externalResource: {
      subdomain: 'cp.cyberstan.uz',
      label: 'Visit cp.cyberstan.uz',
      href: 'https://cp.cyberstan.uz',
    },
  },
  {
    id: 'innovation',
    index: '04',
    title: 'Technology & Innovation',
    shortTitle: 'Tech & Innovation',
    description:
      'Bringing ideas to life through hackathons, workshops, technology events, and collaborative development.',
    extendedOverview:
      'The Technology & Innovation track turns cross-disciplinary ideas into tangible software and hardware prototypes. By uniting designers, engineers, researchers, and organizers, CyberStan creates an environment where students ship real tools, host technical conferences, and build lasting products.',
    imageSrc: '/src/assets/images/domain_innovation_prism_1795803906495.jpg',
    imageAlt:
      'Modular matte obsidian engineering blocks assembling into an ascending geometric prism representing Technology and Innovation',
    focusAreas: [
      'Rapid Prototyping & Full-Stack Product Engineering',
      'Student Hackathons & Multidisciplinary Build Sprints',
      'Open-Source Software & Community Infrastructure',
      'Technical Workshops, Meetups & Speaker Sessions',
    ],
    activities: [
      'Weekend hackathons and product demo days',
      'Cross-domain engineering showcases and lightning talks',
      'Collaborative open-source software development',
    ],
    recommendedStartingPoint:
      'Pitch an idea at our next meetup or team up with builders for an upcoming hackathon.',
  },
];

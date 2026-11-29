/**
 * CyberStan Projects & Initiatives Data
 * ---------------------------------------------------------------------------
 * Editable showcase of community-built software, research prototypes, and
 * technical initiatives. Add or update entries here to publish new member
 * projects without editing React components.
 */

import type { DomainId } from './domains';

export interface ProjectItem {
  id: string;
  name: string;
  domain: DomainId;
  domainLabel: string;
  description: string;
  overview: string;
  techTags: string[];
  diagramVariant: 'neural-graph' | 'security-mesh' | 'algo-tree' | 'system-blueprint';
  isPlaceholder: boolean;
  externalLink?: {
    label: string;
    url: string;
  };
  repositoryStatus: string;
}

export const projectsData: ProjectItem[] = [
  {
    id: 'proj-ai-initiative',
    name: 'Applied AI Research Prototype [Editable Project Slot]',
    domain: 'ai',
    domainLabel: 'Artificial Intelligence',
    description:
      'Template slot for a student-built machine learning tool, Uzbek-language NLP benchmark, or applied computer vision project developed inside CyberStan.',
    overview:
      'Replace this editable placeholder with a real CyberStan member initiative. Document the problem statement, dataset or model approach, contributors, and public GitHub repository URL in src/data/projects.ts.',
    techTags: ['Python', 'PyTorch', 'FastAPI', 'Open Data'],
    diagramVariant: 'neural-graph',
    isPlaceholder: true,
    externalLink: {
      label: 'Configure Repository Link',
      url: 'https://github.com/cyberstan-uz',
    },
    repositoryStatus: 'Editable Template',
  },
  {
    id: 'proj-sec-toolkit',
    name: 'Security Lab & Challenge Framework [Editable Project Slot]',
    domain: 'cybersecurity',
    domainLabel: 'Cybersecurity',
    description:
      'Template slot for open-source security training labs, reproducible Docker challenge templates, or defensive analysis utilities built by members.',
    overview:
      'Use this card to highlight hands-on cybersecurity engineering projects, educational lab environments, or CTF challenge infrastructure templates shared with the community.',
    techTags: ['Docker', 'Linux', 'Go', 'Network Security'],
    diagramVariant: 'security-mesh',
    isPlaceholder: true,
    externalLink: {
      label: 'Explore CTF Ecosystem',
      url: 'https://ctf.cyberstan.uz',
    },
    repositoryStatus: 'Editable Template',
  },
  {
    id: 'proj-cp-archive',
    name: 'Algorithmic Practice & Editorial Archive [Editable Project Slot]',
    domain: 'competitive-programming',
    domainLabel: 'Competitive Programming',
    description:
      'Template slot for curated algorithm study guides, problemset trackers, or multilingual editorial repositories maintained by competitive programmers.',
    overview:
      'Showcase open-source competitive programming utilities, curated problem ladders, and structured algorithmic reference sheets authored by CyberStan members.',
    techTags: ['C++', 'TypeScript', 'Algorithms', 'Markdown'],
    diagramVariant: 'algo-tree',
    isPlaceholder: true,
    externalLink: {
      label: 'Configure Repository Link',
      url: 'https://github.com/cyberstan-uz',
    },
    repositoryStatus: 'Editable Template',
  },
  {
    id: 'proj-innovation-hub',
    name: 'Student Open-Source Product [Editable Project Slot]',
    domain: 'innovation',
    domainLabel: 'Technology & Innovation',
    description:
      'Template slot for hackathon prototypes, campus productivity tools, or civic technology applications built collaboratively by multidisciplinary teams.',
    overview:
      'Publish finished hackathon projects and long-running student engineering initiatives here, linking directly to live deployments and source code repositories.',
    techTags: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    diagramVariant: 'system-blueprint',
    isPlaceholder: true,
    externalLink: {
      label: 'Configure Project Link',
      url: 'https://github.com/cyberstan-uz',
    },
    repositoryStatus: 'Editable Template',
  },
];

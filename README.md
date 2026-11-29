# CyberStan (cyberstan.uz)

> **Build. Learn. Compete. Innovate.**  
> Student-led multidisciplinary technology and innovation community in Uzbekistan.

CyberStan unites students, researchers, and developers across four core disciplines:
* **Artificial Intelligence (AI & ML)** — Neural architectures, computer vision, multilingual NLP, and practical model deployment.
* **Cybersecurity & CTF** — Ethical hacking, forensics, reverse engineering, web security, and independent competition hosting.
* **Competitive Programming** — Algorithmic problem solving, graph theory, dynamic programming, and team scrimmages.
* **Technology & Innovation** — Rapid prototyping, hackathons, open-source development, and campus engineering initiatives.

---

## Tech Stack

* **Framework:** React 19 + TypeScript
* **Build Tool:** Vite 8
* **Styling:** Tailwind CSS v4
* **Motion & Interactions:** Motion (Framer Motion)
* **Icons:** Lucide React

---

## Getting Started

### Prerequisites
* Node.js 18+ (Node 20+ recommended)
* npm 9+

### Installation & Development

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript type verification
npm run lint

# Build production bundle for deployment
npm run build

# Preview production build locally
npm run preview
```

---

## Project Structure

```
cyberstan/
├── public/                 # Static assets (robots.txt, sitemap.xml, site.webmanifest, icons)
├── src/
│   ├── assets/             # Media and images
│   ├── components/         # React UI & interaction components
│   │   ├── AboutSection.tsx
│   │   ├── AmbientGridCanvas.tsx
│   │   ├── CommunitySection.tsx
│   │   ├── CtfPlatformSection.tsx
│   │   ├── CyberStanLogo.tsx
│   │   ├── DetailModal.tsx
│   │   ├── DomainsSection.tsx
│   │   ├── EventsSection.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── JoinSection.tsx
│   │   ├── KineticMotion.tsx
│   │   ├── Navbar.tsx
│   │   └── ProjectsSection.tsx
│   ├── data/               # Centralized configuration & content files
│   │   ├── community.ts    # Community pillars, team profiles, statistics
│   │   ├── domains.ts      # Four core discipline descriptions & resources
│   │   ├── events.ts       # Events, hackathons, and competition schedule
│   │   ├── projects.ts     # Member initiatives and open-source systems
│   │   └── siteConfig.ts   # Central site configuration, branding & links
│   ├── index.css           # Global typography, color tokens & Tailwind setup
│   ├── main.tsx            # Application entry point
│   └── App.tsx             # Root page layout & section composition
├── index.html              # HTML shell with SEO meta tags & JSON-LD structured data
├── package.json            # Project manifest & npm scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration
```

---

## Subdomains & Ecosystem

* Main Community Hub: [cyberstan.uz](https://cyberstan.uz)
* CTF Competition Engine: [ctf.cyberstan.uz](https://ctf.cyberstan.uz)
* AI & Machine Learning Portal: [ai.cyberstan.uz](https://ai.cyberstan.uz)
* Competitive Programming Hub: [cp.cyberstan.uz](https://cp.cyberstan.uz)

---

## License

Copyright &copy; CyberStan Community. All rights reserved.

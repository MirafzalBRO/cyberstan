import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { domainsData } from '../data/domains';
import { CyberStanLogo } from './CyberStanLogo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#080A09] text-[#9BA5A0]">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#home');
              }}
              aria-label="CyberStan Home"
              className="inline-block"
            >
              <CyberStanLogo variant="stacked" />
            </a>
            <p className="text-sm text-[#8D9892] leading-relaxed max-w-xs">
              {siteConfig.brand.tagline}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={siteConfig.links.aiPlatform}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[#00E676] hover:text-[#34F596] transition-colors"
              >
                <span>ai.cyberstan.uz</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={siteConfig.links.ctfPlatform}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[#00E676] hover:text-[#34F596] transition-colors"
              >
                <span>ctf.cyberstan.uz</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={siteConfig.links.cpPlatform}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[#00E676] hover:text-[#34F596] transition-colors"
              >
                <span>cp.cyberstan.uz</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs text-[#F4F6F5] mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    className="text-[#8D9892] hover:text-[#F4F6F5] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Technology Domains */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs text-[#F4F6F5] mb-4">
              Domains
            </h3>
            <ul className="space-y-2.5 text-sm">
              {domainsData.map((domain) => (
                <li key={domain.id}>
                  <a
                    href="#domains"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('#domains');
                    }}
                    className="text-[#8D9892] hover:text-[#F4F6F5] transition-colors"
                  >
                    <span className="font-mono text-xs text-[#5F6A64] mr-2 tabular-nums">
                      {domain.index}
                    </span>
                    {domain.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs text-[#F4F6F5] mb-4">
              Connect
            </h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#8D9892] hover:text-[#00E676] transition-colors"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5F6A64]" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-4 border-t border-white/[0.07] space-y-1 text-xs">
              <p className="text-[#7E8983]">Contact</p>
              {siteConfig.links.contactEmails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="font-mono text-[#C6CFCB] hover:text-[#00E676] transition-colors block break-all"
                >
                  {email}
                </a>
              ))}
              <p className="text-[#68736D] pt-1">{siteConfig.brand.location}</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-14 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#68736D]">
          <p>
            &copy; {currentYear} {siteConfig.brand.copyrightHolder}. All rights reserved.
          </p>
          <p className="font-mono text-[11px] text-[#68736D]">
            {siteConfig.brand.domain} <span aria-hidden="true">·</span> {siteConfig.brand.location}
          </p>
        </div>
      </div>
    </footer>
  );
};

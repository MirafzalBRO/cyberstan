import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type DomainId } from '../data/domains';
import { projectsData, type ProjectItem } from '../data/projects';
import { ProjectDiagram } from './ProjectDiagram';
import { DetailModal } from './DetailModal';
import {
  MaskedReveal,
  ScrollParallaxFrame,
  ScrollRule,
  SpotlightCard,
} from './KineticMotion';

const DOMAIN_FILTERS: Array<{ id: DomainId | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'cybersecurity', label: 'Cybersecurity' },
  { id: 'competitive-programming', label: 'CP' },
  { id: 'innovation', label: 'Innovation' },
];

export const ProjectsSection: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<DomainId | 'all'>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filteredProjects = useMemo(() => {
    if (selectedDomain === 'all') return projectsData;
    return projectsData.filter((p) => p.domain === selectedDomain);
  }, [selectedDomain]);

  // Every entry is still a template slot: hide the section instead of showing placeholders.
  if (projectsData.length === 0) return null;

  return (
    <section
      id="projects"
      className="py-20 lg:py-28 bg-[#080A09] border-b border-white/[0.07] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div>
            <p className="font-mono text-xs text-[#00E676] mb-3">
              Projects &amp; Initiatives
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6F5] leading-[1.1]">
              <MaskedReveal>Student-Built Systems.</MaskedReveal>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter projects by domain"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#101412] border border-white/[0.08] self-start lg:self-auto"
          >
            {DOMAIN_FILTERS.map((filter) => {
              const active = selectedDomain === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedDomain(filter.id)}
                  className={`relative px-3.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#00E676]' : 'text-[#9BA5A0] hover:text-[#F4F6F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-domain-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#1D2420]"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ScrollRule className="mb-10" />

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              >
                <ScrollParallaxFrame
                  offsetY={idx % 2 === 1 ? [30, -18] : [14, -10]}
                  className="h-full"
                >
                  <SpotlightCard className="h-full">
                    <ProjectDiagram variant={project.diagramVariant} />

                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#8D9892]">
                          <span className="text-[#00E676]">{project.domainLabel}</span>
                          <span>{project.repositoryStatus}</span>
                        </div>

                        <h3 className="mt-2.5 font-display text-xl font-semibold text-[#F4F6F5] tracking-tight">
                          {project.name.replace(' [Editable Project Slot]', '')}
                        </h3>

                        <p className="mt-4 font-mono text-xs text-[#7E8983]">
                          {project.techTags.join(' / ')}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F6F5] hover:text-[#00E676] transition-colors cursor-pointer"
                        >
                          <span>Overview</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                        </button>

                        {project.externalLink && (
                          <a
                            href={project.externalLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-[#9BA5A0] hover:text-[#00E676] transition-colors"
                          >
                            <span>Source</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </ScrollParallaxFrame>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <DetailModal
        open={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        eyebrow={
          activeProject
            ? `${activeProject.domainLabel} · ${activeProject.repositoryStatus}`
            : undefined
        }
        title={activeProject ? activeProject.name.replace(' [Editable Project Slot]', '') : ''}
      >
        {activeProject && (
          <div className="space-y-5">
            <div className="rounded-lg overflow-hidden border border-white/[0.08]">
              <ProjectDiagram variant={activeProject.diagramVariant} />
            </div>

            <p className="text-sm sm:text-base text-[#C6CFCB] leading-relaxed">
              {activeProject.description}
            </p>

            {activeProject.overview && (
              <p className="text-xs sm:text-sm text-[#9BA5A0] leading-relaxed border-t border-white/[0.08] pt-3">
                {activeProject.overview}
              </p>
            )}

            <p className="font-mono text-xs text-[#8D9892]">
              {activeProject.techTags.join(' · ')}
            </p>

            {activeProject.externalLink && (
              <div className="pt-2">
                <a
                  href={activeProject.externalLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-sm font-semibold bg-[#00E676] text-[#080A09] rounded-md hover:bg-[#34F596] transition-colors"
                >
                  <span>{activeProject.externalLink.label}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </section>
  );
};

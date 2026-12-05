import { ArrowUpRight, Code2 } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import RevealImage from './RevealImage';

export default function ProjectsPanel() {
  const { items } = SITE_CONTENT.sections.projects;

  return (
    <div className="grid grid-cols-1 gap-6">
      {items.map((project) => {
        const hasLive = Boolean(project.liveUrl && project.liveUrl.trim());
        const hasCode = Boolean(project.codeUrl && project.codeUrl.trim());

        return (
          <article
            key={project.id}
            className="group bg-surface border border-hairline rounded-sm overflow-hidden flex flex-col lg:grid lg:grid-cols-12 transition-all duration-300 hover:-translate-y-1 hover:border-coral/60"
          >
            {/* Thumbnail with Clip-Path Reveal, Scroll Zoom & 400ms Hover Zoom */}
            <div
              className={`bg-[#141414] border-b lg:border-b-0 lg:border-r border-hairline flex items-center justify-center overflow-hidden relative ${
                project.featured
                  ? 'lg:col-span-7 aspect-[16/9] lg:aspect-auto lg:min-h-[310px]'
                  : 'lg:col-span-5 aspect-[16/9] lg:aspect-auto lg:min-h-[240px]'
              }`}
            >
              {project.featured && (
                <span className="absolute top-4 left-4 z-10 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 bg-coral text-white rounded-sm">
                  Featured
                </span>
              )}

              {project.thumbnail ? (
                <RevealImage
                  src={project.thumbnail}
                  alt={`${project.title} preview`}
                  hoverZoom
                  className="w-full h-full"
                />
              ) : (
                <span className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase text-center px-6">
                  {project.thumbnailLabel}
                </span>
              )}
            </div>

            <div
              className={`flex flex-col justify-between ${
                project.featured ? 'lg:col-span-5 p-6 sm:p-8' : 'lg:col-span-7 p-6 sm:p-7'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <h3
                    className={`font-heading font-semibold text-ink ${
                      project.featured ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                    }`}
                  >
                    {project.title}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-coral transition-colors flex-shrink-0 mt-1" />
                </div>

                <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2 mb-4">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {project.tech.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[11px] px-2.5 py-0.5 border border-hairline text-muted rounded-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {(hasLive || hasCode) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {hasLive && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-coral hover:bg-[#d63835] text-white text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {hasCode && (
                    <a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-hairline hover:border-coral text-ink text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

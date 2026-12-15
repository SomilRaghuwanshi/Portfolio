import { ArrowUpRight, Code2, Github, Star } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioStats } from '../context/StatsContext';
import RevealImage from './RevealImage';
import { useCardTilt } from '../utils/useInteractiveMotion';
import githubProfileImg from '../assets/projects/github-profile.png';

function extractRepoName(codeUrl = '') {
  const match = codeUrl.match(/github\.com\/[^/]+\/([^/#?]+)/i);
  return match ? match[1].toLowerCase() : '';
}

function ProjectCard({ project, repoMeta, reverse = false }) {
  const hasLive = Boolean(project.liveUrl && project.liveUrl.trim());
  const hasCode = Boolean(project.codeUrl && project.codeUrl.trim());
  const tilt = useCardTilt(1.8);

  return (
    <article
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="group glass-card rounded-[22px] overflow-hidden flex flex-col lg:grid lg:grid-cols-12"
    >
      {/* Thumbnail (Left for VoteWise, Right for Parallax per zigzag layout) */}
      <div
        className={`bg-[#0B1220]/35 flex items-center justify-center overflow-hidden relative lg:col-span-7 aspect-[16/9] lg:aspect-auto ${
          project.featured ? 'lg:min-h-[310px]' : 'lg:min-h-[260px]'
        } ${reverse ? 'lg:order-2' : 'lg:order-1'}`}
      >
        {project.featured && (
          <span className="absolute top-4 left-4 z-10 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 bg-coral text-white rounded-sm shadow-sm">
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

      {/* Text / Details Column (Right for VoteWise, Left for Parallax) */}
      <div
        className={`flex flex-col justify-between lg:col-span-5 ${
          project.featured ? 'p-6 sm:p-8' : 'p-6 sm:p-7'
        } ${reverse ? 'lg:order-1' : 'lg:order-2'}`}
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
            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-coral group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0 mt-1" />
          </div>

          <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2 mb-4">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.tech.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] px-2.5 py-0.5 bg-white/[0.02] border border-white/[0.06] text-muted rounded-full"
              >
                {tag}
              </span>
            ))}
            {repoMeta && repoMeta.stars > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-0.5 bg-coral/10 border border-coral/25 text-coral rounded-full">
                <Star className="w-3 h-3" aria-hidden="true" />
                {repoMeta.stars}
              </span>
            )}
            {repoMeta?.pushedAt && (
              <span className="font-mono text-[11px] px-2.5 py-0.5 bg-white/[0.02] border border-white/[0.06] text-muted rounded-full">
                Updated {repoMeta.pushedAt}
              </span>
            )}
          </div>
        </div>

        {(hasLive || hasCode) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex items-center gap-1.5 px-4 py-2 bg-coral hover:bg-[#d63835] text-white text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <span className="relative z-10">Live</span>
                <ArrowUpRight className="relative z-10 w-3.5 h-3.5" />
              </a>
            )}

            {hasCode && (
              <a
                href={project.codeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex items-center gap-1.5 px-4 py-2 border border-hairline hover:border-coral text-ink text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <Code2 className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">Code</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function GitHubProfileBanner({ github }) {
  const tilt = useCardTilt(1.2);
  const githubUrl = SITE_CONTENT.socials.github;

  return (
    <article
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="group glass-card rounded-[22px] overflow-hidden"
    >
      <a
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Somil Raghuwanshi GitHub profile"
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
      >
        <div className="px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#0D1117]/80 border-b border-white/[0.05]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Github className="w-4 h-4 text-coral flex-shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink truncate">
              GitHub Profile · @{github?.username || 'SomilRaghuwanshi'}
            </span>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            {github && (
              <span className="hidden sm:inline-block font-mono text-[11px] text-muted">
                {github.publicRepos} repos · {github.totalStars} stars · {github.followers} followers
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted group-hover:text-coral transition-colors">
              <span>View Profile</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>

        <div className="bg-[#0D1117] px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-center overflow-hidden">
          <img
            src={githubProfileImg}
            alt="Somil Raghuwanshi GitHub profile and popular repositories"
            loading="lazy"
            className="w-full max-w-[1060px] h-auto rounded-lg object-contain transition-transform duration-[400ms] ease-out group-hover:scale-[1.015]"
          />
        </div>
      </a>
    </article>
  );
}

export default function ProjectsPanel() {
  const { items } = SITE_CONTENT.sections.projects;
  const { github } = usePortfolioStats();
  const repoMap = new Map(
    (github?.repos || []).map((repo) => [repo.name.toLowerCase(), repo])
  );
  const voteWise = items[0];
  const restProjects = items.slice(1);

  return (
    <div className="grid grid-cols-1 gap-6">
      {voteWise && (
        <ProjectCard
          key={voteWise.id}
          project={voteWise}
          repoMeta={repoMap.get(extractRepoName(voteWise.codeUrl))}
          reverse={false}
        />
      )}
      <GitHubProfileBanner github={github} />
      {restProjects.map((project, idx) => (
        <ProjectCard
          key={project.id}
          project={project}
          repoMeta={repoMap.get(extractRepoName(project.codeUrl))}
          reverse={idx % 2 === 0}
        />
      ))}
    </div>
  );
}

import { ArrowUpRight, Code2, GitFork, Github, Star } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioStats } from '../context/StatsContext';
import RevealImage from './RevealImage';
import { useCardTilt } from '../utils/useInteractiveMotion';

const GITHUB_LANG_COLORS = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  C: '#555555',
  Python: '#3572A5',
  Java: '#b07219',
  Shell: '#89e051',
};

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
          <span className="absolute top-4 left-4 z-10 font-ui font-semibold text-[10px] uppercase tracking-[0.06em] px-2.5 py-1 bg-coral text-white rounded-sm shadow-sm">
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
          <span className="font-ui font-semibold text-[11px] tracking-[0.06em] text-muted uppercase text-center px-6">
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
              className={`font-heading font-bold text-ink ${
                project.featured ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              {project.title}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-coral group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex-shrink-0 mt-1" />
          </div>

          <p className="text-base lg:text-sm text-muted leading-relaxed line-clamp-3 lg:line-clamp-2 mb-4">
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
                className="btn-sheen inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-5 py-2.5 lg:px-4 lg:py-2 bg-coral hover:bg-[#d63835] text-white text-sm lg:text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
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
                className="btn-sheen inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-5 py-2.5 lg:px-4 lg:py-2 border border-hairline hover:border-coral text-ink text-sm lg:text-xs font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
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
  const githubUrl = github?.url || SITE_CONTENT.socials.github;
  const username = github?.username || 'SomilRaghuwanshi';
  const avatarUrl = github?.avatarUrl || `https://github.com/${username}.png`;
  const repos = [...(github?.repos || [])]
    .sort((a, b) => (b.stars || 0) - (a.stars || 0) || String(b.pushedAt || '').localeCompare(String(a.pushedAt || '')))
    .slice(0, 6);

  return (
    <article
      style={{ backdropFilter: 'none', WebkitBackdropFilter: 'none' }}
      className="glass-card rounded-[22px] overflow-hidden"
    >
      <div className="px-4 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-2 bg-[#0D1117]/80 border-b border-white/[0.05]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Github className="w-4 h-4 text-coral flex-shrink-0" aria-hidden="true" />
          <span className="font-ui font-semibold text-xs tracking-[0.02em] text-ink break-words lg:truncate">
            GitHub Profile · @{username}
          </span>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          {github && (
            <span className="hidden sm:inline-block font-ui tabular-nums text-[11px] text-muted">
              {github.publicRepos} repos · {github.totalStars} stars · {github.followers} followers
            </span>
          )}
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Somil Raghuwanshi GitHub profile"
            className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-0 px-2 py-2 lg:p-0 font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
          >
            <span>View Profile</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 hover:translate-x-0.5 hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Live GitHub Profile Section matching exact 1024x275 showcase layout */}
      <div className="bg-[#0D1117] px-4 sm:px-8 py-5 sm:py-6">
        <div className="max-w-[1060px] mx-auto flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-8">
          {/* Left Circular Avatar */}
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${username} GitHub avatar`}
            className="relative flex-shrink-0 w-[min(46vw,176px)] aspect-square lg:w-[232px] lg:h-[232px] rounded-full border border-[#30363d] bg-black overflow-hidden hover:border-[#4493f8]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <img
              src={avatarUrl}
              alt={`${username} GitHub avatar`}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </a>

          {/* Right Popular Repositories Grid */}
          <div className="flex-1 w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-heading text-base lg:text-[15px] font-bold text-[#f0f6fc]">Popular repositories</h3>
              <span className="font-ui font-semibold text-[10px] uppercase tracking-[0.06em] text-[#8b949e]">
                {github?.source === 'live' ? 'Live GitHub' : 'Auto-synced'}
              </span>
            </div>

            {repos.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {repos.map((repo) => {
                  const langColor = GITHUB_LANG_COLORS[repo.language] || '#8b949e';
                  return (
                    <a
                      key={repo.name}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-[6px] border border-[#30363d] bg-[#0D1117] hover:border-[#58a6ff]/70 p-4 flex flex-col justify-between min-h-[104px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base lg:text-sm font-semibold text-[#4493f8] hover:underline break-words lg:truncate">
                            {repo.name}
                          </span>
                          <span className="flex-shrink-0 text-[11px] font-medium text-[#9198a1] border border-[#30363d] rounded-full px-2 py-0.5 leading-tight">
                            Public
                          </span>
                        </div>
                        {repo.description && (
                          <p className="text-base lg:text-xs text-[#9198a1] leading-relaxed line-clamp-2 mt-2">
                            {repo.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-[#9198a1] mt-3">
                        {repo.language && (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="w-3 h-3 rounded-full inline-block"
                              style={{ backgroundColor: langColor }}
                            />
                            <span>{repo.language}</span>
                          </span>
                        )}
                        {repo.stars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{repo.stars}</span>
                          </span>
                        )}
                        {repo.forks > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{repo.forks}</span>
                          </span>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[6px] border border-[#30363d] p-4 text-xs text-[#9198a1]">
                GitHub repositories sync automatically via GitHub Actions and /api/cp-proxy.
              </div>
            )}
          </div>
        </div>
      </div>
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

import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react';
import votewisePreview from '../assets/projects/votewise-preview.jpg';
import RevealImage from './RevealImage';
import Display from './Display';
import { SITE_CONTENT } from '../data/content';

export default function VoteWiseCaseStudy({ onBack }) {
  const voteWiseProject = SITE_CONTENT.sections.projects.items.find((p) => p.id === 'votewise-ai');
  const liveUrl = voteWiseProject?.liveUrl || 'https://votewise-somil.vercel.app/';
  const codeUrl = voteWiseProject?.codeUrl || 'https://github.com/SomilRaghuwanshi/VoteWiseAI';

  return (
    <article className="max-w-[1120px] mx-auto px-5 sm:px-8 py-10 md:py-14 lg:py-20 space-y-12 lg:space-y-14">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] lg:min-h-0 px-2 py-2 lg:px-0 lg:py-1 font-mono text-sm lg:text-xs text-muted hover:text-coral transition-colors mb-6 lg:mb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Work</span>
        </button>

        <p className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-coral mb-3">
          CASE STUDY · FEATURED PROJECT
        </p>
        <h1 className="text-[clamp(2rem,6vw,3.75rem)] lg:text-6xl font-normal text-ink mb-4 [font-synthesis:none]">
          <Display>VoteWise AI: Understand Candidates Beyond Manifestos</Display>
        </h1>
        <p className="text-base text-muted max-w-2xl leading-relaxed mb-6">
          AI-powered election candidate comparison platform that turns public election affidavit data into clear, AI-generated insights.
        </p>

        <div className="flex flex-wrap gap-3 mb-10">
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-5 py-2.5 bg-coral hover:bg-[#d63835] text-white text-base lg:text-sm font-medium rounded-sm transition-colors"
          >
            <span>Live Demo</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
          <a
            href={codeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-5 py-2.5 border border-hairline hover:border-coral text-ink text-base lg:text-sm font-medium rounded-sm transition-colors"
          >
            <Code2 className="w-4 h-4" />
            <span>GitHub Code</span>
          </a>
        </div>

        <RevealImage
          src={votewisePreview}
          alt="VoteWise AI platform interface preview"
          loading="eager"
          className="w-full aspect-[16/9] rounded-sm border border-hairline"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-hairline pt-10 lg:pt-12">
        <div className="bg-surface border border-hairline rounded-sm p-6">
          <h2 className="font-ui text-xs font-semibold uppercase tracking-[0.06em] text-coral mb-3">
            The Problem
          </h2>
          <p className="text-base lg:text-sm text-muted leading-relaxed">
            Public election affidavit disclosures are fragmented and dense, making it hard for voters to compare candidate records quickly and objectively beyond campaign manifestos.
          </p>
        </div>

        <div className="bg-surface border border-hairline rounded-sm p-6">
          <h2 className="font-ui text-xs font-semibold uppercase tracking-[0.06em] text-coral mb-3">
            The Solution
          </h2>
          <p className="text-base lg:text-sm text-muted leading-relaxed">
            Built a full-stack election intelligence platform backed by PostgreSQL and AI-assisted summaries so voters can search, filter, and compare candidates side by side with clarity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-hairline pt-10 lg:pt-12">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink mb-4">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AI'].map((item) => (
              <span
                key={item}
                className="font-ui font-medium text-xs px-3 py-1.5 bg-surface border border-hairline text-ink rounded-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-heading text-xl font-bold text-ink mb-4">What I Built</h2>
          <ul className="space-y-2.5 text-base lg:text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-coral mt-2 flex-shrink-0" />
              <span>Candidate explorer and side-by-side comparison workflows in React and TypeScript.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-coral mt-2 flex-shrink-0" />
              <span>Node.js REST APIs with search, filtering, pagination, and PostgreSQL persistence.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-coral mt-2 flex-shrink-0" />
              <span>AI-generated candidate disclosure insights deployed live on Vercel.</span>
            </li>
          </ul>
        </div>
      </div>
    </article>
  );
}

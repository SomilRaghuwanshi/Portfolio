import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import AsteriskLogo from './AsteriskLogo';
import { SITE_CONTENT } from '../data/content';

export default function Footer({ onNavigate }) {
  return (
    <footer className="section-horizon-top bg-gradient-to-b from-transparent to-[#02040b]/85">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 lg:pb-8">
          <div className="flex items-center gap-3">
            <AsteriskLogo className="w-12 h-12 sm:w-14 sm:h-14 lg:w-55 lg:h-55 flex-shrink-0" />
            <span className="font-ui text-xs tracking-[0.02em] font-medium text-ink">
              {SITE_CONTENT.brand.tagline}
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-4 sm:gap-6">
            <span className="font-ui font-semibold text-[11px] tracking-[0.06em] uppercase text-muted">
              {SITE_CONTENT.brand.location}
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-2 py-2 lg:px-0 lg:py-1 font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="horizon-divider" aria-hidden="true" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-sm lg:text-xs text-muted text-center md:text-left">{SITE_CONTENT.brand.copyright}</span>

          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-1 sm:gap-2 lg:gap-5">
            {SITE_CONTENT.navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item);
                }}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-2.5 py-2 lg:p-0 text-sm lg:text-xs text-muted hover:text-coral transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 lg:gap-4">
            <a
              href={SITE_CONTENT.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 text-muted hover:text-coral transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={SITE_CONTENT.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 text-muted hover:text-coral transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${SITE_CONTENT.socials.email}`}
              aria-label="Email"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 text-muted hover:text-coral transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

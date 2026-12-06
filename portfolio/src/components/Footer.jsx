import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import AsteriskLogo from './AsteriskLogo';
import { SITE_CONTENT } from '../data/content';

export default function Footer({ onNavigate }) {
  return (
    <footer className="section-horizon-top bg-gradient-to-b from-transparent to-[#02040b]/85">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8">
          <div className="flex items-center gap-3">
            <AsteriskLogo className="w-[50px] h-[50px]" />
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-ink">
              {SITE_CONTENT.brand.tagline}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-muted">
              {SITE_CONTENT.brand.location}
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm py-1"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="horizon-divider" aria-hidden="true" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-xs text-muted">{SITE_CONTENT.brand.copyright}</span>

          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-5">
            {SITE_CONTENT.navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item);
                }}
                className="text-xs text-muted hover:text-coral transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <a
              href={SITE_CONTENT.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-muted hover:text-coral transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={SITE_CONTENT.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-muted hover:text-coral transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${SITE_CONTENT.socials.email}`}
              aria-label="Email"
              className="text-muted hover:text-coral transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

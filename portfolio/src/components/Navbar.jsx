import { useEffect, useState } from 'react';
import { Github, Linkedin, Mail, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import AsteriskLogo from './AsteriskLogo';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioMotion } from '../context/MotionContext';

export default function Navbar({ activeNav, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isMotionDisabled } = usePortfolioMotion();
  const resumeDriveUrl = (SITE_CONTENT.socials.resumeDriveUrl || '').trim();

  // rAF-throttled scroll listener to avoid unnecessary re-renders while driving blur + shrink
  useEffect(() => {
    let rafId = 0;
    const updateScrolled = () => {
      rafId = 0;
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrolled);
      }
    };
    updateScrolled();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (e, item) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(item);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled
          ? 'bg-[#050816]/65 backdrop-blur-2xl shadow-[0_12px_40px_-10px_rgba(2,6,23,0.8)]'
          : 'bg-transparent'
      }`}
    >
      <div
        className={`max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-[1fr_auto_1fr] items-center gap-3 transition-[height] duration-300 ease-out ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Left: Minimal text nav links (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          {SITE_CONTENT.navLinks.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleLinkClick(e, item)}
                className={`relative whitespace-nowrap font-ui font-semibold text-xs uppercase tracking-[0.06em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm py-1 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId={isMotionDisabled ? undefined : 'nav-active-pill'}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-coral rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Center: Asterisk mark (Left on mobile, Dead-center on desktop) */}
        <div className="flex items-center lg:justify-center">
          <a
            href="#home"
            aria-label="Back to top"
            onClick={(e) => handleLinkClick(e, { id: 'home', accordionKey: null })}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral transition-transform duration-200 hover:scale-110"
          >
            <AsteriskLogo className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px]" />
          </a>
        </div>

        {/* Right: Small Social Icons + Resume + Mobile Hamburger */}
        <div className="flex items-center justify-end gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 lg:gap-3.5">
            <a
              href={SITE_CONTENT.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="text-muted hover:text-coral hover:-translate-y-0.5 transition-[color,transform] duration-200 inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-2 lg:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={SITE_CONTENT.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="text-muted hover:text-coral hover:-translate-y-0.5 transition-[color,transform] duration-200 inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-2 lg:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${SITE_CONTENT.socials.email}`}
              aria-label="Send email"
              className="text-muted hover:text-coral hover:-translate-y-0.5 transition-[color,transform] duration-200 inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 p-2 lg:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            >
              <Mail className="w-4 h-4" />
            </a>

            <a
              href={resumeDriveUrl || '#resume'}
              target={resumeDriveUrl ? '_blank' : undefined}
              rel={resumeDriveUrl ? 'noopener noreferrer' : undefined}
              onClick={
                resumeDriveUrl
                  ? undefined
                  : (e) => handleLinkClick(e, { id: 'resume', accordionKey: 'resume' })
              }
              title={
                resumeDriveUrl
                  ? 'Open Resume on Google Drive'
                  : 'Drive link placeholder — update SITE_CONTENT.socials.resumeDriveUrl'
              }
              className="btn-sheen group inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-4 py-2 sm:px-5 lg:py-2 border border-coral/60 bg-coral/15 hover:bg-coral hover:border-coral hover:text-white rounded-full font-ui text-xs sm:text-[13px] font-semibold tracking-[0.06em] uppercase text-ink shadow-[0_0_24px_-4px_rgba(232,66,63,0.45)] hover:shadow-[0_0_30px_-2px_rgba(232,66,63,0.7)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span className="relative z-10">Resume</span>
              <span
                aria-hidden="true"
                className="relative z-10 text-coral group-hover:text-white text-xs leading-none transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          </div>

          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 text-ink hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden overflow-hidden bg-[#050816]/90 backdrop-blur-xl section-horizon-bottom"
          >
            <div className="px-5 py-5 flex flex-col gap-3">
              {SITE_CONTENT.navLinks.map((item, idx) => {
                const isActive = activeNav === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleLinkClick(e, item)}
                    initial={isMotionDisabled ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={
                      isMotionDisabled
                        ? { duration: 0 }
                        : { duration: 0.25, delay: idx * 0.035, ease: [0.22, 1, 0.36, 1] }
                    }
                    className={`min-h-[44px] flex items-center py-2.5 font-ui font-semibold text-base uppercase tracking-[0.06em] border-b border-white/[0.05] last:border-none transition-colors ${
                      isActive ? 'text-coral' : 'text-ink hover:text-coral'
                    }`}
                  >
                    {item.label}
                  </motion.a>
                );
              })}

              <div className="flex items-center justify-start gap-3 pt-2">
                <div className="flex items-center flex-wrap gap-2">
                  <a
                    href={SITE_CONTENT.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-muted hover:text-coral transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                  <a
                    href={SITE_CONTENT.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-muted hover:text-coral transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${SITE_CONTENT.socials.email}`}
                    aria-label="Email"
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-muted hover:text-coral transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <a
                    href={resumeDriveUrl || '#resume'}
                    target={resumeDriveUrl ? '_blank' : undefined}
                    rel={resumeDriveUrl ? 'noopener noreferrer' : undefined}
                    onClick={
                      resumeDriveUrl
                        ? () => setMobileOpen(false)
                        : (e) => handleLinkClick(e, { id: 'resume', accordionKey: 'resume' })
                    }
                    className="inline-flex items-center justify-center min-h-[44px] gap-1.5 px-5 py-2.5 border border-coral/60 bg-coral/15 hover:bg-coral hover:text-white rounded-full font-ui text-sm font-semibold tracking-[0.06em] uppercase text-ink transition-colors"
                  >
                    <span>Resume</span>
                    <span aria-hidden="true" className="text-coral text-xs leading-none">
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

import { Suspense, lazy, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ScrollProgressBar from './components/ScrollProgressBar';
import SectionTitle from './components/SectionTitle';
import PerspectiveSwitcher from './components/PerspectiveSwitcher';
import MarqueeStrip from './components/MarqueeStrip';
import ProcessTabs from './components/ProcessTabs';
import MultipliedStats from './components/MultipliedStats';
import JourneyTimeline from './components/JourneyTimeline';
import AccordionRow from './components/AccordionRow';
import ProjectsPanel from './components/ProjectsPanel';
import ResumePanel from './components/ResumePanel';
import AboutPanel from './components/AboutPanel';
import ContactPanel from './components/ContactPanel';
import VoteWiseCaseStudy from './components/VoteWiseCaseStudy';
import Footer from './components/Footer';
import { SITE_CONTENT } from './data/content';
import khabibBg from './assets/khabib-bg.webp';
import { MotionProvider } from './context/MotionContext';
import PageLoader from './components/PageLoader';
import { useMagnetic } from './utils/useInteractiveMotion';

function ClosingCtaButton({ label, onClick }) {
  const magnetic = useMagnetic(6);
  return (
    <button
      ref={magnetic.ref}
      onMouseMove={magnetic.onMouseMove}
      onMouseLeave={magnetic.onMouseLeave}
      type="button"
      onClick={onClick}
      className="btn-sheen group inline-flex items-center gap-2 px-6 py-3.5 bg-coral hover:bg-[#d63835] hover:-translate-y-0.5 text-white text-sm font-medium rounded-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
    >
      <span className="relative z-10">{label}</span>
      <span
        aria-hidden="true"
        className="relative z-10 inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        ↗
      </span>
    </button>
  );
}

const CodingPanel = lazy(() => import('./components/CodingPanel'));

export default function App() {
  const [openAccordions, setOpenAccordions] = useState({
    about: true,
    projects: true,
    coding: true,
    resume: false,
    contact: true,
  });
  const [activeNav, setActiveNav] = useState('home');
  const [routePath, setRoutePath] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const isCaseStudy = routePath === '/work/votewise-ai';

  // Always land at top of Hero on initial page load/refresh (unless an explicit hash exists)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setRoutePath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isCaseStudy) return undefined;
    const sectionToNav = {
      home: 'home',
      'about-intro': 'about',
      work: 'projects',
      'coding-section': 'coding',
      journey: 'journey',
      'resume-section': 'resume',
      closing: 'contact',
    };
    const elements = Object.keys(sectionToNav)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(sectionToNav[entry.target.id] || 'home');
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isCaseStudy]);

  const openCaseStudy = () => {
    window.history.pushState({}, '', '/work/votewise-ai');
    setRoutePath('/work/votewise-ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCaseStudy = () => {
    window.history.pushState({}, '', '/');
    setRoutePath('/');
    setTimeout(() => {
      const target = document.getElementById('projects');
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 60);
  };

  const handleToggleAccordion = (key) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleJumpToSection = (accordionKey, scrollTargetId) => {
    if (isCaseStudy) {
      window.history.pushState({}, '', '/');
      setRoutePath('/');
    }

    const targetKey = scrollTargetId || accordionKey;
    if (!targetKey || targetKey === 'home') {
      setActiveNav('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveNav(accordionKey || targetKey);
    if (accordionKey) {
      setOpenAccordions((prev) => ({ ...prev, [accordionKey]: true }));
    }

    setTimeout(() => {
      const target = document.getElementById(targetKey);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 70);
  };

  const handleNavigate = (item) => {
    const navTargetMap = {
      projects: 'work',
      coding: 'coding-section',
      journey: 'journey',
      resume: 'resume-section',
      about: 'about-intro',
      contact: 'closing',
    };
    handleJumpToSection(item.accordionKey, navTargetMap[item.id] || item.id);
  };

  const { sections, narrative } = SITE_CONTENT;

  return (
    <MotionProvider>
      <PageLoader />
      <div className="min-h-screen bg-transparent text-ink flex flex-col overflow-x-hidden">
        <ScrollProgressBar />
        <Navbar activeNav={activeNav} onNavigate={handleNavigate} />

        {isCaseStudy ? (
          <main className="flex-1 min-w-0">
            <VoteWiseCaseStudy onBack={closeCaseStudy} />
          </main>
        ) : (
          <main className="flex-1 min-w-0">
            {/* 0. HERO */}
            <Hero
              onJumpToSection={(key) =>
                handleJumpToSection(key === 'about-intro' ? null : key, key)
              }
            />

            {/* 1. 01 / THE PERSON BEHIND THE WORK */}
            <section id="about-intro" className="section-horizon-bottom section-twilight py-20 sm:py-28">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.aboutIntro.eyebrow}
                  headlineLead={narrative.aboutIntro.headlineLead}
                  headlineItalic={narrative.aboutIntro.headlineItalic}
                  lines={narrative.aboutIntro.lines}
                />

                <button
                  type="button"
                  onClick={() => handleJumpToSection('about', 'about')}
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-coral transition-colors mb-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm py-1"
                >
                  <span>{narrative.aboutIntro.ctaLabel}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-coral"
                  >
                    ↗
                  </span>
                </button>

                <AccordionRow
                  id="about"
                  number={sections.about.number}
                  title={sections.about.title}
                  subtitle={sections.about.subtitle}
                  isOpen={Boolean(openAccordions.about)}
                  onToggle={handleToggleAccordion}
                >
                  <AboutPanel />
                </AccordionRow>
              </div>
            </section>

            {/* 2. CHOOSE A PERSPECTIVE */}
            <PerspectiveSwitcher
              onSelectAction={(accKey, targetId) => handleJumpToSection(accKey, targetId)}
            />

            {/* SLOW MARQUEE STRIP */}
            <MarqueeStrip />

            {/* 3. 02 / SELECTED WORK */}
            <section id="work" className="section-horizon-bottom bg-transparent py-20 sm:py-28">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.workIntro.eyebrow}
                  headlineLead={narrative.workIntro.headlineLead}
                  headlineItalic={narrative.workIntro.headlineItalic}
                  lines={[narrative.workIntro.subline]}
                />

                {/* Big Numbered Project Rows */}
                <div className="horizon-divider" aria-hidden="true" />
                <div className="mb-10">
                  {sections.projects.items.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="group py-6 sm:py-8 section-horizon-bottom flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-8 min-w-0">
                        <span className="font-mono text-xs text-coral">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-heading text-xl sm:text-3xl font-bold text-ink group-hover:text-white transition-colors">
                            {proj.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted mt-1">
                            {proj.tech.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        {proj.id === 'votewise-ai' && (
                          <button
                            type="button"
                            onClick={openCaseStudy}
                            className="font-mono text-xs px-3 py-1.5 border border-hairline hover:border-coral text-muted hover:text-ink rounded-sm transition-colors"
                          >
                            Case Study ↗
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleJumpToSection('projects', 'projects')}
                          aria-label={`Inspect ${proj.title}`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted group-hover:text-coral transition-colors"
                        >
                          <span>Inspect</span>
                          <span
                            aria-hidden="true"
                            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
                          >
                            ↗
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <AccordionRow
                  id="projects"
                  number={sections.projects.number}
                  title="More ways I build"
                  subtitle={sections.projects.subtitle}
                  isOpen={Boolean(openAccordions.projects)}
                  onToggle={handleToggleAccordion}
                >
                  <ProjectsPanel />
                </AccordionRow>
              </div>
            </section>

            {/* 4. 03 / HOW I THINK & WORK */}
            <ProcessTabs />

            {/* 5. 04 / THE WORK, MULTIPLIED */}
            <MultipliedStats />

            {/* 6. 05 / CODING PROFILES */}
            <section id="coding-section" className="section-horizon-bottom section-twilight py-20 sm:py-28">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.codingIntro.eyebrow}
                  headlineLead={narrative.codingIntro.headlineLead}
                  headlineItalic={narrative.codingIntro.headlineItalic}
                />

                <AccordionRow
                  id="coding"
                  number={sections.coding.number}
                  title={sections.coding.title}
                  subtitle={sections.coding.subtitle}
                  isOpen={Boolean(openAccordions.coding)}
                  onToggle={handleToggleAccordion}
                  backgroundDecor={
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
                    >
                      {/* Predominantly black #08090D with very subtle navy-blue ambient light around (68%, 50%) */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse 50% 60% at 68% 50%, rgba(11, 16, 32, 0.56) 0%, rgba(8, 9, 13, 0.24) 55%, transparent 82%)',
                        }}
                      />

                      {/* Enormous outer soft concentric circles centered around (68%, 50%) */}
                      <div className="absolute left-[68%] top-[50%] -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[860px] lg:w-[980px] aspect-square">
                        <div className="absolute inset-0 rounded-full border border-[#1E3A8A]/[0.055]" />
                        <div className="absolute inset-[13%] rounded-full border border-[#1D4ED8]/[0.045]" />
                        <div className="absolute inset-[25%] rounded-full border border-[#1E3A8A]/[0.03]" />
                      </div>

                      {/* Subtle Khabib portrait behind cards: papakha under ACTIVE DAYS, pointing finger at tab gap, lower body fades out */}
                      <div className="absolute left-[69%] top-[64%] -translate-x-1/2 -translate-y-1/2 w-[460px] sm:w-[580px] lg:w-[640px] aspect-square">
                        <div
                          className="w-full h-full rounded-full overflow-hidden"
                          style={{
                            WebkitMaskImage:
                              'radial-gradient(circle at 50% 45%, #000 32%, rgba(0, 0, 0, 0.62) 56%, transparent 78%)',
                            maskImage:
                              'radial-gradient(circle at 50% 45%, #000 32%, rgba(0, 0, 0, 0.62) 56%, transparent 78%)',
                          }}
                        >
                          <img
                            src={khabibBg}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            style={{
                              filter: 'grayscale(72%) brightness(0.62) contrast(0.86) blur(1.8px)',
                            }}
                            className="w-full h-full object-cover object-[48%_8%] scale-[1.06] opacity-[0.17]"
                          />
                          <div
                            className="absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(180deg, transparent 48%, rgba(8, 9, 13, 0.58) 72%, rgba(8, 9, 13, 0.98) 94%)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  }
                >
                  <Suspense
                    fallback={
                      <div className="h-64 bg-surface border border-hairline rounded-sm animate-pulse" />
                    }
                  >
                    <CodingPanel />
                  </Suspense>
                </AccordionRow>
              </div>
            </section>

            {/* 7. 06 / THE JOURNEY */}
            <JourneyTimeline />

            {/* 8. 07 / RESUME */}
            <section id="resume-section" className="section-horizon-bottom section-twilight py-20 sm:py-28">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.resumeIntro.eyebrow}
                  headlineLead={narrative.resumeIntro.headlineLead}
                  headlineItalic={narrative.resumeIntro.headlineItalic}
                />

                <AccordionRow
                  id="resume"
                  number={sections.resume.number}
                  title={sections.resume.title}
                  subtitle={sections.resume.subtitle}
                  isOpen={Boolean(openAccordions.resume)}
                  onToggle={handleToggleAccordion}
                >
                  <ResumePanel />
                </AccordionRow>
              </div>
            </section>

            {/* 9. 08 / LET'S MAKE IT MATTER */}
            <section id="closing" className="py-20 sm:py-28 bg-transparent">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.closing.eyebrow}
                  headlineLead={narrative.closing.headlineLead}
                  headlineItalic={narrative.closing.headlineItalic}
                />

                <div className="mb-12">
                  <ClosingCtaButton
                    label={narrative.closing.ctaLabel}
                    onClick={() => handleJumpToSection('contact', 'contact')}
                  />
                </div>

                <AccordionRow
                  id="contact"
                  number={sections.contact.number}
                  title={sections.contact.title}
                  subtitle={sections.contact.subtitle}
                  isOpen={Boolean(openAccordions.contact)}
                  onToggle={handleToggleAccordion}
                >
                  <ContactPanel />
                </AccordionRow>
              </div>
            </section>
          </main>
        )}

        <Footer onNavigate={handleNavigate} />
      </div>
    </MotionProvider>
  );
}

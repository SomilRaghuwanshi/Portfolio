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
import ContestGraphDivider from './components/ContestGraphDivider';
import Footer from './components/Footer';
import { SITE_CONTENT } from './data/content';
import khabibBg from './assets/khabib-bg.webp';
import { MotionProvider } from './context/MotionContext';
import { StatsProvider, usePortfolioStats } from './context/StatsContext';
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
      className="btn-sheen group inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-0 px-6 py-3.5 bg-coral hover:bg-[#d63835] hover:-translate-y-0.5 text-white text-base lg:text-sm font-medium rounded-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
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

function AppContent() {
  const { leetcode, codechef, codeforces } = usePortfolioStats();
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
      <div className="min-h-screen bg-transparent text-ink flex flex-col overflow-x-clip">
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
            <section id="about-intro" className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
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
                  className="group inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-1 py-2 lg:px-0 lg:py-1 text-base lg:text-sm font-medium text-ink hover:text-coral transition-colors mb-8 lg:mb-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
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

            {/* 3. 03 / HOW I THINK & WORK */}
            <ProcessTabs />

            {/* 4. 04 / THE WORK, MULTIPLIED */}
            <MultipliedStats />

            {/* 5. 05 / CODING PROFILES */}
            <section id="coding-section" className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.codingIntro.eyebrow}
                  headlineLead={narrative.codingIntro.headlineLead}
                  headlineItalic={narrative.codingIntro.headlineItalic}
                />

                <ContestGraphDivider data={null} />

                <AccordionRow
                  id="coding"
                  number={sections.coding.number}
                  title={sections.coding.title}
                  subtitle={`LeetCode (${leetcode.contestRating.toLocaleString('en-US')}), CodeChef (${codechef.stars}★) & Codeforces (${codeforces.rating.toLocaleString('en-US')})`}
                  isOpen={Boolean(openAccordions.coding)}
                  onToggle={handleToggleAccordion}
                  backgroundDecor={
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
                    >
                      {/* Deep navy ambient light, strongest on the right where the portrait sits */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse 60% 70% at 74% 48%, rgba(16, 24, 52, 0.62) 0%, rgba(9, 12, 24, 0.30) 52%, transparent 82%)',
                        }}
                      />

                      {/* Huge, barely-there concentric rings */}
                      <div className="absolute left-[74%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[min(96vw,440px)] sm:w-[min(92vw,700px)] lg:w-[1040px] aspect-square">
                        <div className="absolute inset-0 rounded-full border border-[#3B5BDB]/[0.07]" />
                        <div className="absolute inset-[13%] rounded-full border border-[#3B5BDB]/[0.055]" />
                        <div className="absolute inset-[26%] rounded-full border border-[#3B5BDB]/[0.04]" />
                      </div>

                      {/* Portrait: hat tucked under ACTIVE DAYS, finger pointing up between the tabs and cards */}
                      <div className="absolute right-[-4%] top-[115px] sm:top-[138px] w-[280px] sm:w-[440px] lg:w-[650px] max-w-[92%]">
                        <div
                          style={{
                            WebkitMaskImage:
                              'radial-gradient(ellipse 62% 66% at 50% 46%, #000 38%, rgba(0, 0, 0, 0.55) 62%, transparent 86%)',
                            maskImage:
                              'radial-gradient(ellipse 62% 66% at 50% 46%, #000 38%, rgba(0, 0, 0, 0.55) 62%, transparent 86%)',
                          }}
                        >
                          <img
                            src={khabibBg}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            style={{
                              filter: 'grayscale(40%) brightness(0.66) contrast(0.95)',
                            }}
                            className="w-full h-auto block opacity-[0.45]"
                          />
                        </div>
                        {/* fade the body/shirt into the page */}
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 74%, rgba(5, 8, 22, 0.8) 94%, rgba(5, 8, 22, 1) 100%)',
                          }}
                        />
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

            {/* 6. 02 / SELECTED WORK */}
            <section id="work" className="section-horizon-bottom bg-transparent py-12 md:py-16 lg:py-28">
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
                        <span className="font-ui font-semibold tabular-nums text-xs text-coral">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-heading text-xl sm:text-3xl font-bold text-ink group-hover:text-white transition-colors">
                            {proj.title}
                          </h3>
                          <p className="text-base lg:text-sm text-muted mt-1">
                            {proj.tech.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        {proj.id === 'votewise-ai' && (
                          <button
                            type="button"
                            onClick={openCaseStudy}
                            className="inline-flex items-center justify-center min-h-[44px] lg:min-h-0 font-mono text-sm lg:text-xs px-4 py-2.5 lg:px-3 lg:py-1.5 border border-hairline hover:border-coral text-muted hover:text-ink rounded-sm transition-colors"
                          >
                            Case Study ↗
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleJumpToSection('projects', 'projects')}
                          aria-label={`Inspect ${proj.title}`}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-2 py-2 lg:p-0 font-mono text-sm lg:text-xs text-muted group-hover:text-coral transition-colors"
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

            {/* 7. 06 / THE JOURNEY */}
            <JourneyTimeline />

            {/* 8. 07 / RESUME */}
            <section id="resume-section" className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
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
            <section id="closing" className="py-12 md:py-16 lg:py-28 bg-transparent">
              <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                <SectionTitle
                  eyebrow={narrative.closing.eyebrow}
                  headlineLead={narrative.closing.headlineLead}
                  headlineItalic={narrative.closing.headlineItalic}
                />

                <div className="mb-8 lg:mb-12">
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

export default function App() {
  return (
    <StatsProvider>
      <AppContent />
    </StatsProvider>
  );
}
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
                      {/* Faint #08090D -> #0B1020 ambient navy glow centered around (68%, 50%) */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse 52% 62% at 68% 52%, rgba(11, 16, 32, 0.72) 0%, rgba(8, 9, 13, 0.35) 55%, transparent 82%)',
                        }}
                      />

                      {/* Enormous circular rings & subtle Khabib silhouette anchored at (68%, 62%) matching reference */}
                      <div className="absolute left-[68%] top-[62%] -translate-x-1/2 -translate-y-1/2 w-[500px] sm:w-[620px] lg:w-[700px] aspect-square">
                        {/* Outer soft concentric circles (1px border, very low opacity, no bright glow) */}
                        <div className="absolute -inset-[22%] rounded-full border border-[#1E3A8A]/[0.055]" />
                        <div className="absolute -inset-[8%] rounded-full border border-[#1E3A8A]/[0.045]" />
                        <div className="absolute inset-[8%] rounded-full border border-[#1E3A8A]/[0.035]" />

                        {/* Circular radial-masked Khabib (face, pointing finger, upper shoulder; lower body fades out) */}
                        <div
                          className="absolute inset-[2%] rounded-full overflow-hidden"
                          style={{
                            WebkitMaskImage:
                              'radial-gradient(circle at 50% 42%, #000 22%, rgba(0, 0, 0, 0.65) 48%, transparent 74%)',
                            maskImage:
                              'radial-gradient(circle at 50% 42%, #000 22%, rgba(0, 0, 0, 0.65) 48%, transparent 74%)',
                          }}
                        >
                          <img
                            src={khabibBg}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            style={{
                              filter: 'grayscale(100%) brightness(0.75) contrast(0.84) blur(2.5px)',
                            }}
                            className="w-full h-full object-cover object-[52%_12%] scale-[1.18] opacity-[0.085] mix-blend-lighten"
                          />
                          {/* Smooth bottom & edge fade so lower body disappears cleanly into #08090D */}
                          <div
                            className="absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(8, 9, 13, 0.08) 0%, rgba(8, 9, 13, 0.44) 56%, rgba(8, 9, 13, 0.96) 88%)',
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

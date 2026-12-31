import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RefreshCw } from 'lucide-react';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import heroPortrait from '../assets/hero-portrait.jpg';
import signatureLogo from '../assets/sragh-signature.svg';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioMotion } from '../context/MotionContext';
import { usePortfolioStats } from '../context/StatsContext';
import HeroParticleCanvas from './HeroParticleCanvas';
import HeroRoleBackdrop from './HeroRoleBackdrop';
import Display from './Display';
import SortingName from './SortingName';
import LeetCodeTierBadge from './LeetCodeTierBadge';
import { useMagnetic } from '../utils/useInteractiveMotion';

function StripStat({ value, suffix = '', label, badge = null }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const { isMotionDisabled } = usePortfolioMotion();
  const [count, setCount] = useState(isMotionDisabled ? value : 0);
  const countRef = useRef(count);
  countRef.current = count;

  useEffect(() => {
    if (isMotionDisabled) {
      setCount(value);
      return undefined;
    }
    if (!inView) return undefined;

    let rafId;
    const duration = 950;
    const start = performance.now();
    const fromValue = countRef.current;

    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(fromValue + (value - fromValue) * eased));
      if (p < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, isMotionDisabled]);

  return (
    <div ref={ref} className="px-5 sm:px-8 py-5 sm:py-6 flex flex-col justify-between">
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] leading-none text-ink tabular-nums">
          {count.toLocaleString('en-US')}
          {suffix && <span className="text-coral">{suffix}</span>}
        </div>
        {badge}
      </div>
      <p className="text-[11px] sm:text-xs text-muted mt-2 leading-snug max-w-[26ch]">
        {label}
      </p>
    </div>
  );
}

export default function Hero({ onJumpToSection }) {
  const { hero } = SITE_CONTENT;
  const { leetcode, codechef, codeforces, github, refreshing, refreshAll } = usePortfolioStats();
  const { isMotionDisabled } = usePortfolioMotion();

  const totalSolved =
    (leetcode.solved?.total || 0) +
    (codechef.totalSolved || 0) +
    (typeof codeforces.solvedCount === 'number' ? codeforces.solvedCount : 0);

  const liveHeroStats = [
    {
      value: leetcode.contestRating,
      suffix: '',
      label: `LeetCode contest rating (Top ${leetcode.topPercent}%)`,
      badge: (
        <LeetCodeTierBadge
          rating={leetcode.contestRating}
          topPercent={leetcode.topPercent}
          size="xs"
        />
      ),
    },
    {
      value: totalSolved || hero.stats[1]?.value || 1000,
      suffix: '+',
      label: 'Problems solved across LeetCode, CodeChef and Codeforces',
    },
    {
      value: Math.max(SITE_CONTENT.sections.projects.items.length, github.publicRepos || 0),
      suffix: '+',
      label: github.publicRepos ? 'Public repositories & projects built' : 'Projects built',
    },
  ];
  const heroRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isRolePaused, setIsRolePaused] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [hasRoleCycleStarted, setHasRoleCycleStarted] = useState(false);
  const [activeRoleIndex, setActiveRoleIndex] = useState(null);
  const magneticExplore = useMagnetic(6);

  const rolesCount = hero.roles?.length || 0;
  const isRoleLoopRunning =
    !isMotionDisabled && !isRolePaused && isHeroInView && !isTabHidden && rolesCount > 0;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Pause role loop & SVG animations when Hero is off-screen
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause role loop & SVG animations when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Reset cycle cleanly when reduced motion / Motion Off is enabled
  useEffect(() => {
    if (isMotionDisabled) {
      setHasRoleCycleStarted(false);
      setActiveRoleIndex(null);
    }
  }, [isMotionDisabled]);

  // Start automatic role animation ~1 second after page load
  useEffect(() => {
    if (hasRoleCycleStarted || !isRoleLoopRunning) return undefined;
    const startTimer = window.setTimeout(() => {
      setHasRoleCycleStarted(true);
      setActiveRoleIndex(0);
    }, 1000);
    return () => window.clearTimeout(startTimer);
  }, [hasRoleCycleStarted, isRoleLoopRunning]);

  // Hold each role for 4 seconds on a continuous loop
  useEffect(() => {
    if (!hasRoleCycleStarted || !isRoleLoopRunning) return undefined;
    const cycleTimer = window.setInterval(() => {
      setActiveRoleIndex((prev) => (prev === null ? 0 : (prev + 1) % rolesCount));
    }, 4000);
    return () => window.clearInterval(cycleTimer);
  }, [hasRoleCycleStarted, isRoleLoopRunning, rolesCount]);

  // Layered scroll parallax across 150vh sticky hero
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    scrollProgressRef.current = latest;
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.5,
  });

  const m = isMobile ? 0.5 : 1;

  // 1. Portrait (back layer): slow 0.3x drift, slight scale 1 -> 0.96, fades out by 78%
  const portraitY = useTransform(smooth, [0, 1], [0, -45 * m]);
  const portraitScale = useTransform(smooth, [0, 1], [1, 0.96]);
  const portraitOpacity = useTransform(smooth, [0, 0.65, 0.82], [1, 0.9, 0]);

  // 2. Dot wave (middle layer): 0.6x drift + horizontal flow (+40px desktop, 0 mobile)
  const waveY = useTransform(smooth, [0, 1], [0, -85 * m]);
  const waveX = useTransform(smooth, [0, 1], [0, isMobile ? 0 : 40]);

  // 3. Name (front layer): faster 1.15x slide up overlapping portrait as user scrolls
  const nameY = useTransform(smooth, [0, 1], [0, -170 * m]);
  const nameOpacity = useTransform(smooth, [0, 0.55, 0.88], [1, 1, 0]);

  // 4. Eyebrow, tagline, buttons, caption: staggered 1.05x to 1.28x
  const eyebrowY = useTransform(smooth, [0, 1], [0, -145 * m]);
  const eyebrowOpacity = useTransform(smooth, [0, 0.5, 0.82], [1, 0.85, 0]);

  const bodyY = useTransform(smooth, [0, 1], [0, -190 * m]);
  const bodyOpacity = useTransform(smooth, [0, 0.52, 0.85], [1, 0.85, 0]);

  const captionY = useTransform(smooth, [0, 1], [0, -210 * m]);
  const captionOpacity = useTransform(smooth, [0, 0.48, 0.8], [1, 0.75, 0]);

  // 5. Stats strip: subtle rise from below and overlap bottom of hero
  const statsY = useTransform(smooth, [0, 0.4, 1], [isMobile ? 8 : 12, 0, -70 * m]);

  const handleResolved = useCallback(() => {}, []);

  // Staggered entrance sequence (180ms apart)
  const enterUp = (delay) =>
    isMotionDisabled
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] },
        };

  return (
    <section
      id="home"
      ref={heroRef}
      className={`relative bg-gradient-to-b from-black via-black to-[#050816] section-horizon-bottom ${
        isMotionDisabled ? '' : 'min-h-[145vh]'
      }`}
    >
      <div
        className={`${
          isMotionDisabled
            ? 'relative flex flex-col justify-between min-h-[calc(100vh-4rem)]'
            : 'sticky top-16 min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden'
        }`}
      >
        {/* Ultra-subtle animated background grid strictly behind the portrait stage */}
        {!isMotionDisabled && (
          <div
            aria-hidden="true"
            className="hero-ambient-grid pointer-events-none absolute -inset-8 z-0 opacity-60"
          />
        )}

        {/* Rotated warm-orange "S. Ragh" signature mark anchored in the Hero top-left corner */}
        <motion.div
          style={isMotionDisabled ? undefined : { y: eyebrowY, opacity: eyebrowOpacity }}
          className="absolute top-6 left-4 sm:top-9 sm:left-8 lg:top-12 lg:left-12 z-20 will-change-transform"
        >
          <motion.a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="S. Ragh signature"
            {...enterUp(0.42)}
            className="group inline-flex items-center justify-center p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-md"
          >
            <img
              src={signatureLogo}
              alt="S. Ragh signature"
              draggable={false}
              className="h-[22px] sm:h-[34px] lg:h-[42px] w-auto max-w-none select-none -rotate-[20deg] origin-center transition-all duration-300 group-hover:scale-105 group-hover:brightness-110 drop-shadow-[0_0_20px_rgba(242,89,67,0.3)]"
            />
          </motion.a>
        </motion.div>

        {/* Main Centered Editorial Stage */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-[1280px] w-full mx-auto px-5 sm:px-8 pt-0 pb-2 text-center">
          {/* 1. Role Backdrop (z-0) + Portrait (z-10) + Right-side Identity Stack (z-20) */}
          <div className="relative z-0 w-full flex flex-col items-center justify-center mb-4 lg:mb-0">
            <HeroRoleBackdrop
              activeIndex={activeRoleIndex}
              paused={!isRoleLoopRunning}
              isStatic={isMotionDisabled}
            />

            <div className="relative z-10 w-full flex justify-center">
              <HeroParticleCanvas
                src={heroPortrait}
                alt={hero.portraitAlt}
                isMotionDisabled={isMotionDisabled}
                scrollProgressRef={scrollProgressRef}
                onResolved={handleResolved}
                photoParallaxStyle={{
                  y: portraitY,
                  scale: portraitScale,
                  opacity: portraitOpacity,
                }}
                waveParallaxStyle={{
                  y: waveY,
                  x: waveX,
                }}
              />
            </div>

            {/* 3 stacked right-aligned role items flanking the upper portrait on desktop, compactly centered on smaller screens */}
            {hero.roles && hero.roles.length > 0 && (
              <motion.div
                style={isMotionDisabled ? undefined : { y: eyebrowY, opacity: eyebrowOpacity }}
                className="relative z-20 mt-2 mb-1 lg:my-0 flex flex-col items-center lg:items-end lg:absolute lg:right-0 lg:top-[30%] lg:-translate-y-1/2 lg:pr-5 will-change-transform"
              >
                {/* Delicate vertical horizon spine linking the 3 disciplines on desktop */}
                <span
                  aria-hidden="true"
                  className="hidden lg:block absolute right-0 top-2 bottom-9 w-[1px] bg-gradient-to-b from-transparent via-[#F25943]/40 to-transparent"
                />

                <ul
                  aria-label="Core disciplines"
                  className="flex flex-wrap justify-center gap-2 lg:flex-col lg:items-end lg:text-right lg:gap-3.5"
                >
                  {hero.roles.map((role, idx) => {
                    const isCycling = !isMotionDisabled && activeRoleIndex !== null;
                    const isActive = isCycling && activeRoleIndex === idx;
                    const isDimmed = isCycling && activeRoleIndex !== idx;

                    return (
                      <motion.li
                        key={role}
                        {...enterUp(0.58 + idx * 0.14)}
                        className="list-none"
                      >
                        <div
                          style={{ opacity: isDimmed ? 0.35 : 1 }}
                          className={`group relative flex items-center gap-2 lg:flex-row-reverse rounded-full px-2.5 py-1 lg:px-4 lg:py-2 border border-white/[0.04] lg:border-transparent bg-white/[0.02] lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none transition-all duration-500 ${
                            isActive ? 'lg:-translate-x-1' : ''
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-500 ${
                              isActive
                                ? 'bg-[#FF6B4A] scale-125 shadow-[0_0_16px_rgba(242,89,67,0.95)]'
                                : isDimmed
                                  ? 'bg-[#F25943]/60 scale-90 shadow-none'
                                  : 'bg-[#F25943] shadow-[0_0_12px_rgba(242,89,67,0.7)]'
                            }`}
                          />
                          <span
                            className={`font-heading text-[11px] sm:text-sm lg:text-lg xl:text-[1.3rem] font-medium tracking-[-0.01em] whitespace-nowrap bg-clip-text text-transparent transition-all duration-500 ${
                              isActive
                                ? 'bg-gradient-to-r from-[#FF9F7A] via-[#FF684B] to-[#F25943] drop-shadow-[0_0_22px_rgba(242,89,67,0.42)]'
                                : 'bg-gradient-to-r from-[#FF7D54] via-[#F25943] to-[#E8423F] drop-shadow-[0_0_18px_rgba(242,89,67,0.18)]'
                            }`}
                          >
                            {role}
                          </span>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>

                {!isMotionDisabled && (
                  <button
                    type="button"
                    onClick={() => setIsRolePaused((p) => !p)}
                    aria-label={isRolePaused ? 'Play role animation' : 'Pause role animation'}
                    aria-pressed={isRolePaused}
                    className="mt-2 lg:mt-2.5 lg:mr-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/[0.06] bg-white/[0.015] hover:border-coral/35 text-[10px] font-mono uppercase tracking-[0.1em] text-muted/80 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  >
                    {isRolePaused ? (
                      <Play className="w-2.5 h-2.5" aria-hidden="true" />
                    ) : (
                      <Pause className="w-2.5 h-2.5" aria-hidden="true" />
                    )}
                    <span>{isRolePaused ? 'Play' : 'Pause'}</span>
                  </button>
                )}
              </motion.div>
            )}
          </div>

          {/* 2. Eyebrow & Name positioned down to match the indicated pink horizon line */}
          <motion.div
            style={isMotionDisabled ? undefined : { y: eyebrowY, opacity: eyebrowOpacity }}
            className="mt-1 sm:-mt-2 lg:-mt-3 relative z-20 will-change-transform"
          >
            <motion.p
              {...enterUp(0.35)}
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.22em] uppercase text-muted"
            >
              {hero.eyebrow}
            </motion.p>
          </motion.div>

          {/* 3. Name (front layer, scaled cleanly so first name never clips on narrow mobile/tablet) */}
          <motion.div
            style={isMotionDisabled ? undefined : { y: nameY, opacity: nameOpacity }}
            className="relative z-20 mt-1 sm:mt-1.5 max-w-full px-1 will-change-transform"
          >
            <motion.h1
              {...enterUp(0.55)}
              className="font-normal text-ink tracking-[0.005em] leading-[1.02] text-[clamp(2.2rem,7.2vw,7.35rem)] md:whitespace-nowrap [font-synthesis:none]"
            >
              <Display className="block md:inline">{hero.firstName}</Display>{' '}
              <SortingName
                text={hero.lastName}
                isMotionDisabled={isMotionDisabled}
                className="block md:inline"
              />
            </motion.h1>
          </motion.div>

          {/* 4. Tagline + 5. Actions */}
          <motion.div
            style={isMotionDisabled ? undefined : { y: bodyY, opacity: bodyOpacity }}
            className="relative z-20 mt-2.5 sm:mt-3 flex flex-col items-center will-change-transform"
          >
            <motion.p
              {...enterUp(0.75)}
              className="font-sans text-xs sm:text-sm text-muted leading-relaxed max-w-[44ch]"
            >
              {hero.tagline}
            </motion.p>

            <motion.div
              {...enterUp(0.95)}
              className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-5 sm:gap-7"
            >
              <button
                ref={magneticExplore.ref}
                onMouseMove={magneticExplore.onMouseMove}
                onMouseLeave={magneticExplore.onMouseLeave}
                type="button"
                onClick={() =>
                  onJumpToSection(hero.primaryCta.targetAccordion, hero.primaryCta.targetSection)
                }
                className="btn-sheen px-6 py-2.5 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-sky-400/35 hover:shadow-[0_0_26px_-6px_rgba(56,189,248,0.22)] text-ink text-xs sm:text-sm font-medium transition-[border-color,box-shadow,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <span className="relative z-10">{hero.primaryCta.label} ↓</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onJumpToSection(
                    hero.secondaryCta.targetAccordion,
                    hero.secondaryCta.targetSection
                  )
                }
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm text-ink hover:text-coral border-b border-hairline hover:border-coral pb-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <span>{hero.secondaryCta.label}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-coral"
                >
                  ↗
                </span>
              </button>
            </motion.div>
          </motion.div>

          {/* 6. Spaced Caption */}
          <motion.div
            style={isMotionDisabled ? undefined : { y: captionY, opacity: captionOpacity }}
            className="relative z-20 mt-3 sm:mt-3.5 will-change-transform"
          >
            <motion.p
              {...enterUp(1.12)}
              className="font-mono text-[10px] tracking-[0.14em] sm:tracking-[0.22em] uppercase text-muted"
            >
              {hero.caption}
            </motion.p>
          </motion.div>
        </div>

        {/* 7. Bottom Stats Strip */}
        <motion.div
          style={isMotionDisabled ? undefined : { y: statsY }}
          className="relative z-30 w-full bg-gradient-to-b from-transparent via-[#050816]/65 to-[#050816]/90 backdrop-blur-xl section-horizon-top will-change-transform"
        >
          <motion.div
            {...enterUp(1.28)}
            className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.04]"
          >
            {liveHeroStats.map((stat) => (
              <StripStat
                key={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
                badge={stat.badge}
              />
            ))}

            <div className="px-5 sm:px-8 py-5 sm:py-6 flex flex-col justify-center gap-2">
              <div className="flex flex-col">
                {hero.statsClosing.map((line) => (
                  <span
                    key={line}
                    className="font-mono text-[11px] sm:text-xs tracking-[0.12em] uppercase text-muted leading-relaxed"
                  >
                    {line}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={refreshAll}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] uppercase tracking-[0.1em] text-muted hover:text-coral transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
              >
                <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{refreshing ? 'Syncing stats...' : 'Refresh live stats'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

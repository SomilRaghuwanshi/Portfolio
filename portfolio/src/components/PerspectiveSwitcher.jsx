import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioMotion } from '../context/MotionContext';
import { usePortfolioStats } from '../context/StatsContext';
import Display from './Display';
import { useMagnetic } from '../utils/useInteractiveMotion';

export default function PerspectiveSwitcher({ onSelectAction }) {
  const { eyebrow, items: baseItems } = SITE_CONTENT.narrative.perspective;
  const { leetcode, codechef, codeforces } = usePortfolioStats();
  const [selectedId, setSelectedId] = useState(baseItems[0].id);
  const { isMotionDisabled } = usePortfolioMotion();
  const magneticCta = useMagnetic(5);

  const totalSolved =
    (leetcode.solved?.total || 0) +
    (codechef.totalSolved || 0) +
    (typeof codeforces.solvedCount === 'number' ? codeforces.solvedCount : 0);

  const items = baseItems.map((item) => {
    if (item.id === 'solve') {
      return {
        ...item,
        line: `${totalSolved.toLocaleString('en-US')}+ solved problems across LeetCode (${leetcode.contestRating.toLocaleString('en-US')}) and CodeChef (${codechef.totalSolved}), plus Codeforces (${codeforces.rating.toLocaleString('en-US')}).`,
      };
    }
    if (item.id === 'learn') {
      return {
        ...item,
        line: `${leetcode.activeDays} active days this year and a ${leetcode.maxStreak}-day max streak while studying B.Tech CSE at IET DAVV.`,
      };
    }
    return item;
  });

  const current = items.find((item) => item.id === selectedId) || items[0];

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSelectedId(items[(idx + 1) % items.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedId(items[(idx - 1 + items.length) % items.length].id);
    }
  };

  return (
    <section className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-24">
      <motion.div
        initial={isMotionDisabled ? false : { opacity: 0, x: -18 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1280px] mx-auto px-5 sm:px-8"
      >
        <p className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted mb-6">
          {eyebrow}
        </p>

        <div
          role="tablist"
          aria-label="Choose a perspective"
          className="flex flex-wrap gap-3 mb-10"
        >
          {items.map((item, idx) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`relative min-h-[44px] lg:min-h-0 px-5 py-2.5 rounded-[14px] border font-heading text-base font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'text-white border-coral/80 shadow-[0_0_24px_-6px_rgba(232,66,63,0.3)]'
                    : 'bg-white/[0.025] border-white/[0.06] text-muted hover:text-ink hover:border-white/[0.12] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.12)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isMotionDisabled ? undefined : 'perspective-active-bg'}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="absolute inset-0 bg-coral rounded-[13px] -z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={isMotionDisabled ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={isMotionDisabled ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-ink mb-3 [font-synthesis:none]">
              <Display>{current.headline}</Display>
            </h3>
            <p className="text-base text-muted leading-relaxed mb-6">
              {current.line}
            </p>
            <button
              ref={magneticCta.ref}
              onMouseMove={magneticCta.onMouseMove}
              onMouseLeave={magneticCta.onMouseLeave}
              type="button"
              onClick={() => onSelectAction(current.accordionKey, current.targetSection)}
              className="btn-sheen group inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-2 py-2 lg:px-1 lg:py-1 text-base lg:text-sm font-medium text-ink hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
            >
              <span>{current.ctaLabel}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-coral"
              >
                ↗
              </span>
            </button>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

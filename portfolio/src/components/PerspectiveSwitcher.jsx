import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioMotion } from '../context/MotionContext';
import Display from './Display';

export default function PerspectiveSwitcher({ onSelectAction }) {
  const { eyebrow, items } = SITE_CONTENT.narrative.perspective;
  const [selectedId, setSelectedId] = useState(items[0].id);
  const { isMotionDisabled } = usePortfolioMotion();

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
    <section className="border-b border-hairline py-20 sm:py-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mb-6">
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
                className={`px-5 py-2.5 rounded-sm border font-heading text-sm sm:text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'bg-coral text-white border-coral'
                    : 'bg-surface border-hairline text-muted hover:text-ink hover:border-coral/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={isMotionDisabled ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={isMotionDisabled ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-ink mb-3 [font-synthesis:none]">
              <Display>{current.headline}</Display>
            </h3>
            <p className="text-sm sm:text-base text-muted leading-relaxed mb-6">
              {current.line}
            </p>
            <button
              type="button"
              onClick={() => onSelectAction(current.accordionKey, current.targetSection)}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm py-1"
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
      </div>
    </section>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import SectionTitle from './SectionTitle';
import { usePortfolioMotion } from '../context/MotionContext';
import { useCardTilt } from '../utils/useInteractiveMotion';

function ProcessStepCard({ step, idx, isMotionDisabled }) {
  const tilt = useCardTilt(2.5);

  return (
    <motion.div
      initial={isMotionDisabled ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        isMotionDisabled
          ? { duration: 0 }
          : { duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }
      }
      className="h-full"
    >
      <article
        ref={tilt.ref}
        onMouseMove={tilt.onMouseMove}
        onMouseLeave={tilt.onMouseLeave}
        className="glass-card rounded-[20px] p-6 h-full flex flex-col justify-between gap-4"
      >
        <div>
          <span className="font-ui font-semibold text-xs text-coral block mb-3 tabular-nums">{step.num}</span>
          <h3 className="font-heading text-lg font-bold text-ink mb-2">
            {step.title}
          </h3>
          <p className="text-base lg:text-sm text-muted leading-relaxed">
            {step.detail}
          </p>
        </div>
      </article>
    </motion.div>
  );
}

export default function ProcessTabs() {
  const { eyebrow, headlineLead, headlineItalic, tabs } = SITE_CONTENT.narrative.process;
  const [activeId, setActiveId] = useState(tabs[0].id);
  const { isMotionDisabled } = usePortfolioMotion();

  const currentTab = tabs.find((t) => t.id === activeId) || tabs[0];

  return (
    <section id="process" className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <SectionTitle
          eyebrow={eyebrow}
          headlineLead={headlineLead}
          headlineItalic={headlineItalic}
          variant="fade-right"
        />

        <div role="tablist" aria-label="Work disciplines" className="flex flex-wrap gap-3 mb-10">
          {tabs.map((tab) => {
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveId(tab.id)}
                className={`relative min-h-[44px] lg:min-h-0 px-4 py-2.5 lg:py-2 text-sm font-ui font-medium rounded-[14px] border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'text-white border-coral/80 shadow-[0_0_24px_-6px_rgba(232,66,63,0.3)]'
                    : 'bg-white/[0.025] border-white/[0.06] text-muted hover:text-ink hover:border-white/[0.12] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.12)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isMotionDisabled ? undefined : 'process-tab-bg'}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="absolute inset-0 bg-coral rounded-[13px]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab.id}
            initial={isMotionDisabled ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={isMotionDisabled ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6"
          >
            {currentTab.steps.map((step, idx) => (
              <ProcessStepCard
                key={step.num}
                step={step}
                idx={idx}
                isMotionDisabled={isMotionDisabled}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

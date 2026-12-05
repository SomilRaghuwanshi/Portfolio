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
        className="glass-card border border-hairline rounded-md p-6 h-full flex flex-col justify-between gap-4 hover:border-coral/50"
      >
        <div>
          <span className="font-mono text-xs text-coral block mb-3">{step.num}</span>
          <h3 className="font-heading text-lg font-semibold text-ink mb-2">
            {step.title}
          </h3>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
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
    <section id="process" className="border-b border-hairline py-20 sm:py-28">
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
                className={`relative px-4 py-2 text-xs sm:text-sm font-mono rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'text-white border-coral'
                    : 'glass-card border-hairline text-muted hover:text-ink hover:border-coral/60'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isMotionDisabled ? undefined : 'process-tab-bg'}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="absolute inset-0 bg-coral rounded-[5px]"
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
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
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

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import SectionTitle from './SectionTitle';
import { usePortfolioMotion } from '../context/MotionContext';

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
                className={`px-4 py-2 text-xs sm:text-sm font-mono rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'bg-coral text-white border-coral'
                    : 'bg-surface border-hairline text-muted hover:text-ink hover:border-coral/60'
                }`}
              >
                {tab.label}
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
            {currentTab.steps.map((step) => (
              <article
                key={step.num}
                className="bg-surface border border-hairline rounded-sm p-6 flex flex-col justify-between gap-4 hover:border-coral/50 transition-colors"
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
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

import { useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import SectionTitle from './SectionTitle';
import { usePortfolioMotion } from '../context/MotionContext';

export default function JourneyTimeline() {
  const { eyebrow, headlineLead, headlineItalic, entries } = SITE_CONTENT.narrative.journey;
  const containerRef = useRef(null);
  const { isMotionDisabled } = usePortfolioMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });

  return (
    <section id="journey" className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <SectionTitle
          eyebrow={eyebrow}
          headlineLead={headlineLead}
          headlineItalic={headlineItalic}
          variant="fade-left"
        />

        <div ref={containerRef} className="relative pl-8 sm:pl-12 max-w-3xl">
          {/* Base Grey Track */}
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-3 top-2 bottom-2 w-[1px] bg-hairline"
          />

          {/* Red Progress Line Filling on Scroll */}
          <motion.div
            aria-hidden="true"
            style={isMotionDisabled ? { scaleY: 1 } : { scaleY: scrollYProgress }}
            className="absolute left-2 sm:left-3 top-2 bottom-2 w-[2px] -ml-[0.5px] bg-coral origin-top"
          />

          <div className="space-y-6">
            {entries.map((entry, idx) => (
              <motion.article
                key={entry.phase}
                initial={isMotionDisabled ? false : { opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] sm:-left-[41px] top-6 w-2.5 h-2.5 rounded-full bg-coral border-2 border-void"
                />
                <div className="glass-card rounded-[20px] p-5 sm:p-6">
                  {entry.date && (
                    <div className="font-mono text-xs text-muted mb-1">{entry.date}</div>
                  )}
                  <h3 className="font-heading text-xl sm:text-2xl font-semibold text-ink mb-2">
                    {entry.phase}
                  </h3>
                  <p className="text-base lg:text-sm text-muted leading-relaxed">{entry.detail}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

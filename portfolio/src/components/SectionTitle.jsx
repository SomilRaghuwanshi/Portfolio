import { motion } from 'framer-motion';
import { usePortfolioMotion } from '../context/MotionContext';
import Display from './Display';

export default function SectionTitle({ eyebrow, headlineLead, headlineItalic, lines = [] }) {
  const { isMotionDisabled } = usePortfolioMotion();

  const lineProps = (delay = 0) =>
    isMotionDisabled
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] },
        };

  return (
    <header className="mb-10 sm:mb-12">
      <motion.p
        {...lineProps(0)}
        className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mb-3"
      >
        {eyebrow}
      </motion.p>

      <motion.h2
        {...lineProps(0.08)}
        className="font-normal tracking-[0.005em] leading-[0.96] text-ink max-w-4xl text-[clamp(2.35rem,4.6vw,3.85rem)] [font-synthesis:none]"
      >
        <Display>{headlineLead}</Display>{' '}
        <em className="font-serif italic font-normal text-ink/90">{headlineItalic}</em>
      </motion.h2>

      {lines.length > 0 && (
        <div className="mt-4 space-y-1.5 max-w-2xl">
          {lines.map((line, i) => (
            <motion.p
              key={i}
              {...lineProps(0.14 + i * 0.06)}
              className="text-sm sm:text-base text-muted leading-relaxed"
            >
              {line}
            </motion.p>
          ))}
        </div>
      )}
    </header>
  );
}

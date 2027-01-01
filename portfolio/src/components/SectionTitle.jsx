import { motion } from 'framer-motion';
import { usePortfolioMotion } from '../context/MotionContext';
import Display from './Display';

export default function SectionTitle({
  eyebrow,
  headlineLead,
  headlineItalic,
  lines = [],
  variant = 'fade-up',
}) {
  const { isMotionDisabled } = usePortfolioMotion();

  const initialByVariant = {
    'fade-up': { opacity: 0, y: 16 },
    'fade-left': { opacity: 0, x: -20, y: 4 },
    'fade-right': { opacity: 0, x: 20, y: 4 },
    scale: { opacity: 0, scale: 0.96, y: 8 },
  };
  const initialState = initialByVariant[variant] || initialByVariant['fade-up'];

  const lineProps = (delay = 0) =>
    isMotionDisabled
      ? {}
      : {
          initial: initialState,
          whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
          viewport: { once: true, amount: 0.25 },
          transition: { duration: 0.58, delay, ease: [0.16, 1, 0.3, 1] },
        };

  return (
    <header className="mb-8 lg:mb-12">
      <motion.p
        {...lineProps(0)}
        className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted mb-3"
      >
        {eyebrow}
      </motion.p>

      <motion.h2
        {...lineProps(0.08)}
        className="font-normal tracking-[0.005em] leading-[0.96] text-ink max-w-4xl text-[clamp(2rem,6vw,3.85rem)] lg:text-[clamp(2.35rem,4.6vw,3.85rem)] [font-synthesis:none]"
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
              className="text-base text-muted leading-relaxed"
            >
              {line}
            </motion.p>
          ))}
        </div>
      )}
    </header>
  );
}

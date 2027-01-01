import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { SITE_CONTENT } from '../data/content';
import SectionTitle from './SectionTitle';
import { usePortfolioMotion } from '../context/MotionContext';
import { usePortfolioStats } from '../context/StatsContext';
import LeetCodeTierBadge from './LeetCodeTierBadge';
import { useCardTilt } from '../utils/useInteractiveMotion';

function BigStat({ prefix = '', value, decimals = 0, displaySuffix = '', caption, badge = null, idx = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const { isMotionDisabled } = usePortfolioMotion();
  const [current, setCurrent] = useState(isMotionDisabled ? value : 0);
  const tilt = useCardTilt(2.5);

  useEffect(() => {
    if (isMotionDisabled) {
      setCurrent(value);
      return undefined;
    }
    if (!inView) return undefined;

    let rafId;
    const duration = 950;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(value * eased);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setCurrent(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, isMotionDisabled]);

  const formatted =
    decimals > 0
      ? current.toFixed(decimals)
      : Math.round(current).toLocaleString('en-US');

  return (
    <motion.div
      ref={ref}
      initial={isMotionDisabled ? false : { opacity: 0, scale: 0.96, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={
        isMotionDisabled
          ? { duration: 0 }
          : { duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }
      }
      className="h-full"
    >
      <div
        ref={tilt.ref}
        onMouseMove={tilt.onMouseMove}
        onMouseLeave={tilt.onMouseLeave}
        className="glass-card rounded-[20px] p-6 sm:p-8 h-full flex flex-col justify-between"
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="font-heading font-bold text-4xl sm:text-5xl lg:text-[3.25rem] leading-none tracking-tight text-ink tabular-nums">
            {prefix && <span className="text-coral">{prefix}</span>}
            {formatted}
            {displaySuffix && <span className="text-coral">{displaySuffix}</span>}
          </div>
          {badge}
        </div>
        <p className="font-ui text-base lg:text-sm text-muted mt-3">{caption}</p>
      </div>
    </motion.div>
  );
}

export default function MultipliedStats() {
  const { eyebrow, headlineLead, headlineItalic } = SITE_CONTENT.narrative.multiplied;
  const { leetcode } = usePortfolioStats();

  const stats = [
    {
      value: leetcode.contestRating,
      displaySuffix: '',
      caption: 'LeetCode contest rating',
      badge: (
        <LeetCodeTierBadge
          rating={leetcode.contestRating}
          topPercent={leetcode.topPercent}
          size="xs"
        />
      ),
    },
    {
      prefix: 'Top ',
      value: leetcode.topPercent,
      decimals: 2,
      displaySuffix: '%',
      caption: 'Global LeetCode contest percentile',
    },
    { value: leetcode.solved.total, displaySuffix: '', caption: 'LeetCode problems solved' },
    { value: leetcode.maxStreak, displaySuffix: '-day', caption: 'Max active LeetCode streak' },
  ];

  return (
    <section className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <SectionTitle
          eyebrow={eyebrow}
          headlineLead={headlineLead}
          headlineItalic={headlineItalic}
          variant="scale"
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {stats.map((item, idx) => (
            <BigStat
              key={item.caption}
              prefix={item.prefix || ''}
              value={item.value}
              decimals={item.decimals || 0}
              displaySuffix={item.displaySuffix || ''}
              caption={item.caption}
              badge={item.badge || null}
              idx={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';

export default function AccordionRow({
  id,
  number,
  title,
  subtitle,
  isOpen,
  onToggle,
  backgroundDecor = null,
  children,
}) {
  const rowRef = useRef(null);
  const userToggledRef = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!userToggledRef.current) return undefined;
    userToggledRef.current = false;

    if (!isOpen || !rowRef.current) return undefined;
    const timer = setTimeout(() => {
      if (!rowRef.current) return;
      const rect = rowRef.current.getBoundingClientRect();
      const topOffset = 80;
      if (rect.top < topOffset || rect.top > window.innerHeight * 0.55) {
        const y = rect.top + window.scrollY - topOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, prefersReduced]);

  const handleClick = () => {
    userToggledRef.current = true;
    onToggle(id);
  };

  const panelId = `accordion-panel-${id}`;
  const buttonId = `accordion-trigger-${id}`;

  return (
    <section
      id={id}
      ref={rowRef}
      aria-labelledby={buttonId}
      className="relative section-horizon-bottom scroll-mt-20 overflow-hidden"
    >
      {isOpen && backgroundDecor}

      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleClick}
        className="relative z-10 w-full py-5 sm:py-7 lg:py-9 flex items-center justify-between gap-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
      >
        <div className="flex items-baseline gap-4 sm:gap-8 min-w-0">
          <span
            className={`font-ui font-semibold tabular-nums text-xs sm:text-sm transition-colors duration-200 ${
              isOpen ? 'text-coral' : 'text-muted group-hover:text-coral'
            }`}
          >
            {number}
          </span>
          <div className="min-w-0">
            <h2
              className={`font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight transition-colors duration-200 ${
                isOpen ? 'text-ink' : 'text-ink/90 group-hover:text-white'
              }`}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-base lg:text-sm text-muted mt-1 leading-snug lg:truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className={`flex-shrink-0 w-11 h-11 lg:w-10 lg:h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
            isOpen
              ? 'border-coral/70 bg-coral/10 text-coral rotate-45 shadow-[0_0_20px_-4px_rgba(232,66,63,0.22)]'
              : 'border-white/[0.08] bg-white/[0.02] text-muted group-hover:border-white/[0.18] group-hover:text-ink group-hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.16)]'
          }`}
        >
          <Plus className="w-4 h-4" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 overflow-hidden"
          >
            <div className="pb-10 pt-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

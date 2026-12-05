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
      className="border-b border-hairline scroll-mt-20"
    >
      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleClick}
        className="w-full py-7 sm:py-9 flex items-center justify-between gap-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
      >
        <div className="flex items-baseline gap-4 sm:gap-8 min-w-0">
          <span
            className={`font-mono text-xs sm:text-sm transition-colors duration-200 ${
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
              <p className="text-xs sm:text-sm text-muted mt-1 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <span
          aria-hidden="true"
          className={`flex-shrink-0 w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
            isOpen
              ? 'border-coral bg-coral/10 text-coral rotate-45'
              : 'border-hairline text-muted group-hover:border-coral group-hover:text-coral'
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
            className="overflow-hidden"
          >
            <div className="pb-10 pt-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

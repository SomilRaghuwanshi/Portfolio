import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AsteriskLogo from './AsteriskLogo';
import { usePortfolioMotion } from '../context/MotionContext';

const SESSION_KEY = 'somil_loader_seen_v1';

/**
 * Minimal editorial page reveal curtain on first session load.
 * Skipped immediately when MOTION OFF or prefers-reduced-motion is active.
 */
export default function PageLoader() {
  const { isMotionDisabled } = usePortfolioMotion();
  const [visible, setVisible] = useState(() => {
    if (isMotionDisabled) return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible || isMotionDisabled) {
      setVisible(false);
      return undefined;
    }

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setVisible(false);
    }, 520);

    return () => clearTimeout(timer);
  }, [visible, isMotionDisabled]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.98 }}
          transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-[100] bg-void flex flex-col items-center justify-center gap-4 pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.85, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          >
            <AsteriskLogo className="w-55 h-55" />
          </motion.div>
          <div className="w-28 h-[1px] bg-hairline overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="w-full h-full bg-coral origin-left"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { motion, useScroll, useSpring } from 'framer-motion';
import { usePortfolioMotion } from '../context/MotionContext';

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const { isMotionDisabled } = usePortfolioMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (isMotionDisabled) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-coral origin-left z-[60] pointer-events-none"
    />
  );
}

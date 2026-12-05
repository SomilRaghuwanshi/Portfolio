import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { usePortfolioMotion } from '../context/MotionContext';

/**
 * Scroll-driven image reveal:
 * - Bottom-to-top clip-path wipe + 1.08 -> 1 scale on viewport entry (once)
 * - Spring-smoothed 1.0 -> 1.05 zoom tied to scroll progress, clipped inside container
 * - Optional 400ms ease-out hover zoom on the inner img (no inline transform conflict)
 * - Respects MOTION OFF toggle and prefers-reduced-motion
 */
export default function RevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  hoverZoom = false,
  loading = 'lazy',
}) {
  const containerRef = useRef(null);
  const { isMotionDisabled } = usePortfolioMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.5,
  });

  const scrollScale = useTransform(smoothScroll, [0, 1], [1, 1.05]);

  if (isMotionDisabled) {
    return (
      <div ref={containerRef} className={`overflow-hidden ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          className={`w-full h-full object-cover object-top ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.35 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-full will-change-[clip-path,opacity]"
      >
        <motion.div
          style={{ scale: scrollScale }}
          className="w-full h-full will-change-transform"
        >
          <motion.div
            initial={{ scale: 1.08 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full will-change-transform"
          >
            <img
              src={src}
              alt={alt}
              loading={loading}
              className={`w-full h-full object-cover object-top ${
                hoverZoom
                  ? 'origin-[50%_35%] transition-transform duration-[400ms] ease-out group-hover:scale-[1.04]'
                  : ''
              } ${imgClassName}`}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

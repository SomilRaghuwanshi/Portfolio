import { useEffect, useRef } from 'react';
import { usePortfolioMotion } from '../context/MotionContext';

/**
 * Smooth 60fps cursor-based ambient lighting layer.
 * Uses requestAnimationFrame linear interpolation on transform only (zero layout shift).
 */
export default function CursorSpotlight() {
  const spotRef = useRef(null);
  const { isMotionDisabled } = usePortfolioMotion();

  useEffect(() => {
    if (isMotionDisabled || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches || window.innerWidth < 1024) return undefined;

    let rafId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currX = targetX;
    let currY = targetY;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.12;
      currY += (targetY - currY) * 0.12;
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${currX - 320}px, ${currY - 320}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [isMotionDisabled]);

  if (isMotionDisabled) return null;

  return (
    <div
      ref={spotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-[640px] h-[640px] rounded-full pointer-events-none z-[1] hidden lg:block will-change-transform"
      style={{
        background:
          'radial-gradient(circle, rgba(232, 66, 63, 0.055) 0%, rgba(255, 255, 255, 0.025) 36%, transparent 70%)',
      }}
    />
  );
}

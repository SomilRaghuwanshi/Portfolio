import { useCallback, useEffect, useRef, useState } from 'react';
import { usePortfolioMotion } from '../context/MotionContext';

/**
 * Detects whether the current device supports fine desktop pointer hover.
 */
function useFinePointer() {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches && window.innerWidth >= 1024);
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return fine;
}

/**
 * Magnetic cursor-pull interaction throttled via requestAnimationFrame.
 * Automatically disabled on touch devices, MOTION OFF, and prefers-reduced-motion.
 */
export function useMagnetic(strength = 6) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const { isMotionDisabled } = usePortfolioMotion();
  const finePointer = useFinePointer();

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const onMouseMove = useCallback(
    (e) => {
      if (isMotionDisabled || !finePointer || !ref.current) return;
      const el = ref.current;
      const rect = el.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 * strength;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2 * strength;

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (el) el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    },
    [isMotionDisabled, finePointer, strength]
  );

  const onMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

/**
 * Gentle 3D card tilt throttled via requestAnimationFrame (CSS transform only).
 * Automatically disabled on touch devices, MOTION OFF, and prefers-reduced-motion.
 */
export function useCardTilt(maxDeg = 2.5) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const { isMotionDisabled } = usePortfolioMotion();
  const finePointer = useFinePointer();

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const onMouseMove = useCallback(
    (e) => {
      if (isMotionDisabled || !finePointer || !ref.current) return;
      const el = ref.current;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * maxDeg * 2).toFixed(2);
      const ry = (nx * maxDeg * 2).toFixed(2);

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (el) {
          el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        }
      });
    },
    [isMotionDisabled, finePointer, maxDeg]
  );

  const onMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (ref.current) {
      ref.current.style.transform = '';
    }
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

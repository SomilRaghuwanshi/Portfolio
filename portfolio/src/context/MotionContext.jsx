import { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';

const MotionContext = createContext({
  motionEnabled: true,
  isMotionDisabled: false,
  toggleMotion: () => {},
});

const STORAGE_KEY = 'somil_motion_enabled';

export function MotionProvider({ children }) {
  const framerReduced = useReducedMotion();
  const [mediaReduced, setMediaReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setMediaReduced(mq.matches);
    onChange();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const [motionEnabled, setMotionEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(motionEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [motionEnabled]);

  const toggleMotion = () => setMotionEnabled((prev) => !prev);
  const isMotionDisabled = Boolean(framerReduced) || mediaReduced || !motionEnabled;

  return (
    <MotionContext.Provider value={{ motionEnabled, isMotionDisabled, toggleMotion }}>
      <MotionConfig reducedMotion={isMotionDisabled ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}

export function usePortfolioMotion() {
  return useContext(MotionContext);
}

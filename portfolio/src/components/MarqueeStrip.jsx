import { usePortfolioMotion } from '../context/MotionContext';
import Display from './Display';

const WORDS = ['BUILD', 'SOLVE', 'SHIP', 'LEARN'];

export default function MarqueeStrip() {
  const { isMotionDisabled } = usePortfolioMotion();

  const renderGroup = (prefix) => (
    <div className="flex items-center gap-10 pr-10">
      {WORDS.map((word, idx) => (
        <span key={`${prefix}-${idx}`} className="flex items-center gap-10">
          <Display className="text-4xl sm:text-6xl tracking-[0.04em] marquee-outlined select-none">
            {word}
          </Display>
          <span className="text-coral text-lg" aria-hidden="true">
            •
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="marquee-group section-horizon-bottom bg-transparent py-8 overflow-hidden"
      aria-label="Core principles: Build, Solve, Ship, Learn"
    >
      {isMotionDisabled ? (
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
          {WORDS.map((word) => (
            <Display
              key={word}
              className="text-3xl sm:text-5xl tracking-[0.04em] marquee-outlined"
            >
              {word}
            </Display>
          ))}
        </div>
      ) : (
        <div className="marquee-track">
          {renderGroup('a')}
          {renderGroup('b')}
          {renderGroup('c')}
        </div>
      )}
    </div>
  );
}

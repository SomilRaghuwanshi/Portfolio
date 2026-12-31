import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_SHUFFLED_11 = [4, 9, 1, 7, 0, 10, 3, 6, 2, 8, 5];

function getInitialShuffledOrder(length) {
  if (length === DEFAULT_SHUFFLED_11.length) {
    return [...DEFAULT_SHUFFLED_11];
  }
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Real Selection Sort returning each intermediate permutation state
 * so letters visibly slide into ascending target-index order.
 */
export function buildSelectionSortSteps(initialOrder) {
  const arr = [...initialOrder];
  const steps = [[...arr]];

  for (let i = 0; i < arr.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      steps.push([...arr]);
    }
  }

  return steps;
}

export default function SortingName({ text = 'Raghuwanshi', isMotionDisabled = false, className = '' }) {
  const chars = useMemo(() => Array.from(text), [text]);
  const steps = useMemo(
    () => buildSelectionSortSteps(getInitialShuffledOrder(chars.length)),
    [chars.length]
  );

  const measureRef = useRef(null);
  const [slotXs, setSlotXs] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [settled, setSettled] = useState(() => isMotionDisabled);

  // Measure each character's exact final offsetLeft inside the flow-reserved word
  useLayoutEffect(() => {
    if (isMotionDisabled) {
      setSettled(true);
      return undefined;
    }

    const measure = () => {
      const container = measureRef.current;
      if (!container) return;
      const spans = Array.from(container.children);
      if (spans.length !== chars.length) return;
      const xs = spans.map((el) => el.offsetLeft);
      if (xs.some((x) => Number.isFinite(x))) {
        setSlotXs(xs);
      }
    };

    measure();
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) measure();
      });
    }
    window.addEventListener('resize', measure);
    return () => {
      active = false;
      window.removeEventListener('resize', measure);
    };
  }, [chars.length, isMotionDisabled]);

  // Run Selection Sort right as PageLoader lifts & Hero name fades in (~620ms),
  // completing the visible sort in under 1 second (~820ms animation duration).
  useEffect(() => {
    if (isMotionDisabled) {
      setSettled(true);
      return undefined;
    }

    setStepIdx(0);
    setSettled(false);

    const swapCount = Math.max(1, steps.length - 1);
    const initialDelay = 620;
    const stepMs = Math.min(68, Math.floor(660 / swapCount));
    const timers = [];

    for (let s = 1; s < steps.length; s++) {
      timers.push(
        window.setTimeout(() => {
          setStepIdx(s);
        }, initialDelay + (s - 1) * stepMs)
      );
    }

    const finishAt = initialDelay + (steps.length - 1) * stepMs + 170;
    timers.push(
      window.setTimeout(() => {
        setSettled(true);
      }, finishAt)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isMotionDisabled, steps]);

  const currentOrder = steps[stepIdx] || steps[steps.length - 1];
  const showAnimatedLetters = !isMotionDisabled && !settled && Array.isArray(slotXs) && slotXs.length === chars.length;

  return (
    <em
      data-sorting-name="true"
      data-sort-settled={settled ? 'true' : 'false'}
      className={`relative font-serif italic font-normal ${className}`}
    >
      {/* Screen readers always read the intact, correctly spelled surname */}
      <span className="sr-only">{text}</span>

      <span className="relative inline-block whitespace-nowrap">
        {/* Exact flow anchor reserving width & height so layout never shifts */}
        <span
          ref={measureRef}
          aria-hidden="true"
          className={`inline-block ${showAnimatedLetters ? 'invisible select-none' : ''}`}
        >
          {chars.map((ch, idx) => (
            <span key={idx} className="inline-block">
              {ch}
            </span>
          ))}
        </span>

        {/* Shuffled -> Selection-Sorted GPU transform overlay */}
        {showAnimatedLetters && (
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none select-none"
          >
            {chars.map((ch, charIdx) => {
              const slotIdx = currentOrder.indexOf(charIdx);
              const x = slotXs[slotIdx] ?? 0;
              return (
                <span
                  key={charIdx}
                  style={{
                    transform: `translate3d(${x}px, 0, 0)`,
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="inline-block absolute left-0 top-0 will-change-transform"
                >
                  {ch}
                </span>
              );
            })}
          </span>
        )}
      </span>
    </em>
  );
}

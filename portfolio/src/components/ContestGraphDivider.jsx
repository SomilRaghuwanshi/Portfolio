import { useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolioMotion } from '../context/MotionContext';

/**
 * Scroll-triggered contest rating curve divider for the CP section.
 * Shows a plain .horizon-divider until a contest JSON dataset is provided.
 *
 * Expected data shape when provided:
 * {
 *   platform: 'LeetCode' | 'CodeChef' | 'Codeforces',
 *   currentRating: number,
 *   history: Array<{ date?: string, rating: number }>
 * }
 */
export default function ContestGraphDivider({ data = null }) {
  const { isMotionDisabled } = usePortfolioMotion();
  const containerRef = useRef(null);
  const pathRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(() => isMotionDisabled);
  const [pathLength, setPathLength] = useState(1200);

  const history = Array.isArray(data?.history) ? data.history : [];
  const hasValidGraph = Boolean(data && history.length >= 2);

  useEffect(() => {
    if (isMotionDisabled) {
      setHasEntered(true);
      return undefined;
    }
    if (!hasValidGraph) return undefined;

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasValidGraph, isMotionDisabled]);

  const { linePath, areaPath, lastPoint } = useMemo(() => {
    if (!hasValidGraph) {
      return { linePath: '', areaPath: '', lastPoint: null };
    }

    const width = 1200;
    const height = 64;
    const padX = 8;
    const padY = 10;

    const ratings = history.map((pt) => Number(pt.rating || 0));
    const min = Math.min(...ratings);
    const max = Math.max(...ratings);
    const span = Math.max(1, max - min);

    const pts = ratings.map((rating, idx) => {
      const x = padX + (idx / (ratings.length - 1)) * (width - padX * 2);
      const y = height - padY - ((rating - min) / span) * (height - padY * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const line = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
      .join(' ');
    const area = `${line} L${pts[pts.length - 1].x} ${height} L${pts[0].x} ${height} Z`;

    return { linePath: line, areaPath: area, lastPoint: pts[pts.length - 1] };
  }, [hasValidGraph, history]);

  useEffect(() => {
    if (!pathRef.current) return;
    try {
      const len = Math.ceil(pathRef.current.getTotalLength());
      if (len > 0) setPathLength(len);
    } catch {
      // ignore SVG measurement errors
    }
  }, [linePath]);

  // Plain divider until the user provides/confirms a contest JSON file
  if (!hasValidGraph) {
    return <div data-contest-divider="plain" className="horizon-divider my-6" aria-hidden="true" />;
  }

  const labelRating =
    data.currentRating != null
      ? Number(data.currentRating).toLocaleString('en-US')
      : Number(history[history.length - 1].rating).toLocaleString('en-US');

  return (
    <div
      ref={containerRef}
      data-contest-divider="graph"
      className="relative my-6 pt-5 pb-2"
    >
      <div className="flex items-center justify-end mb-1.5">
        <span className="inline-flex items-center gap-1.5 font-ui font-semibold text-[11px] text-muted tracking-[0.04em] tabular-nums">
          <span className="w-1.5 h-1.5 rounded-full bg-coral" aria-hidden="true" />
          <span>{data.platform}</span>
          <span className="text-ink font-medium">{labelRating}</span>
        </span>
      </div>

      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        className="w-full h-14 overflow-visible"
        aria-label={`${data.platform} contest rating progression (${labelRating})`}
      >
        <defs>
          <linearGradient id="contest-divider-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8423F" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#E8423F" stopOpacity={0} />
          </linearGradient>
        </defs>

        <line
          x1={0}
          y1={63}
          x2={1200}
          y2={63}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />

        <path
          d={areaPath}
          fill="url(#contest-divider-grad)"
          style={{
            opacity: hasEntered ? 1 : 0,
            transition: isMotionDisabled ? 'none' : 'opacity 900ms ease 250ms',
          }}
        />

        <path
          ref={pathRef}
          d={linePath}
          fill="none"
          stroke="#E8423F"
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: pathLength,
            strokeDashoffset: hasEntered ? 0 : pathLength,
            transition: isMotionDisabled
              ? 'none'
              : 'stroke-dashoffset 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {lastPoint && (
          <circle
            cx={lastPoint.x}
            cy={lastPoint.y}
            r={3}
            fill="#E8423F"
            style={{
              opacity: hasEntered ? 1 : 0,
              transition: isMotionDisabled ? 'none' : 'opacity 400ms ease 850ms',
            }}
          />
        )}
      </svg>
    </div>
  );
}

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mountain,
  RefreshCw,
} from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { usePortfolioMotion } from '../context/MotionContext';
import { usePortfolioStats } from '../context/StatsContext';
import SectionTitle from './SectionTitle';
import LeetCodeTierBadge from './LeetCodeTierBadge';
import {
  buildJourneyMilestones,
  describeSourceStatus,
  formatShortDate,
} from '../utils/journeyData';

const TRAIL_PATH_D =
  'M 110 438 C 205 426, 285 404, 315 376 C 345 348, 280 326, 355 300 C 425 276, 480 292, 550 266 C 625 238, 622 200, 712 184 C 795 170, 822 152, 892 126 C 950 104, 986 90, 1024 72';

const LABEL_POSITIONS = [
  'above',
  'below',
  'above',
  'below',
  'below',
  'above',
];

const GRAPH_ACCENTS = {
  leetcode: '#E8423F',
  codeforces: '#22C55E',
  codechef: '#38BDF8',
};

function ContestTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const isNeg = String(pt.delta).startsWith('-');
  return (
    <div className="bg-[#070B18] border border-white/[0.12] px-3.5 py-2.5 rounded-md text-xs shadow-xl">
      <div className="font-heading font-medium text-ink mb-1 max-w-[220px] truncate">
        {pt.contest}
      </div>
      <div className="font-mono text-muted text-[11px] mb-1.5">{pt.date}</div>
      <div className="flex items-center justify-between gap-4 font-mono">
        <span className="text-muted">Rank #{pt.rank}</span>
        <span className={isNeg ? 'text-coral' : 'text-emerald-400'}>{pt.delta}</span>
        <span className="text-ink font-semibold">{pt.rating}</span>
      </div>
    </div>
  );
}

function SourcePill({ label, status }) {
  const toneClass =
    status.tone === 'live'
      ? 'border-emerald-500/35 text-emerald-300 bg-emerald-500/[0.08]'
      : status.tone === 'cached'
        ? 'border-sky-400/35 text-sky-300 bg-sky-400/[0.08]'
        : status.tone === 'manual'
          ? 'border-amber-400/35 text-amber-300 bg-amber-400/[0.08]'
          : 'border-coral/40 text-coral bg-coral/[0.08]';

  return (
    <span
      title={`${label}: ${status.note}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] ${toneClass}`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full ${
          status.tone === 'live'
            ? 'bg-emerald-400'
            : status.tone === 'cached'
              ? 'bg-sky-400'
              : status.tone === 'manual'
                ? 'bg-amber-400'
                : 'bg-coral'
        }`}
      />
      <span>
        {label}: {status.badge}
      </span>
    </span>
  );
}

function MilestoneDetailCard({
  milestone,
  activeIdx,
  total,
  onPrev,
  onNext,
  panelId,
}) {
  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={`journey-panel-title-${milestone.id}`}
      className="glass-card rounded-[20px] p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-ui font-semibold tabular-nums text-xs uppercase tracking-[0.06em] text-coral">
              Checkpoint {milestone.stepNumber} / {String(total).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <span className="font-ui font-semibold text-xs text-muted uppercase tracking-[0.06em]">
              {milestone.elevationLabel}
            </span>
            <span className="font-ui font-medium tabular-nums text-xs px-2.5 py-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] text-ink">
              {milestone.date}
            </span>
          </div>

          <h3
            id={`journey-panel-title-${milestone.id}`}
            className="font-heading text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-ink tracking-tight"
          >
            {milestone.phase}
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={activeIdx === 0}
            aria-label="Previous milestone checkpoint"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-[38px] lg:min-h-[38px] rounded-full border border-white/[0.08] bg-white/[0.025] text-ink hover:border-coral hover:text-coral disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={activeIdx === total - 1}
            aria-label="Next milestone checkpoint"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-[38px] lg:min-h-[38px] rounded-full border border-white/[0.08] bg-white/[0.025] text-ink hover:border-coral hover:text-coral disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-base text-ink/90 leading-relaxed">{milestone.detail}</p>

      {milestone.metrics && milestone.metrics.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {milestone.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-[14px] border border-white/[0.06] bg-[#0B1220]/55 px-3.5 py-2.5"
            >
              <div className="font-ui font-semibold text-[11px] uppercase tracking-[0.06em] text-muted">
                {m.label}
              </div>
              <div className="font-ui tabular-nums text-sm sm:text-base font-semibold text-ink mt-1">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
        <div className="flex flex-wrap items-center gap-2">
          {(milestone.platforms || []).map((tag) => (
            <span
              key={tag}
              className="font-mono text-[11px] px-2.5 py-1 rounded-full border border-white/[0.06] bg-white/[0.02] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {milestone.links?.live && (
            <a
              href={milestone.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-0 px-3 py-2 lg:px-2.5 lg:py-1 rounded-full bg-coral text-white font-mono text-xs font-medium hover:bg-[#d63835] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span>Live VoteWise AI</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          {milestone.links?.repo && (
            <a
              href={milestone.links.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-0 px-3 py-2 lg:px-2.5 lg:py-1 rounded-full border border-white/[0.12] text-ink font-mono text-xs hover:border-coral hover:text-coral transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <span>GitHub Repo</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          <span className="font-mono text-[11px] text-muted">{milestone.dateSource}</span>
        </div>
      </div>
    </div>
  );
}

export default function JourneyTimeline() {
  const { eyebrow, headlineLead, headlineItalic } = SITE_CONTENT.narrative.journey;
  const {
    leetcode,
    codeforces,
    codechef,
    github,
    syncedAt,
    refreshing,
    refreshAll,
  } = usePortfolioStats();
  const { isMotionDisabled } = usePortfolioMotion();

  const sectionRef = useRef(null);
  const trailPathRef = useRef(null);
  const climberLenRef = useRef(0);
  const desktopTabRefs = useRef([]);
  const mobileTabRefs = useRef([]);

  const milestones = useMemo(
    () => buildJourneyMilestones({ leetcode, codeforces, codechef, github }),
    [leetcode, codeforces, codechef, github]
  );

  const [activeIdx, setActiveIdx] = useState(4); // Default on "Today" milestone near summit
  const [graphPlatform, setGraphPlatform] = useState('leetcode');
  const [trailData, setTrailData] = useState({
    totalLength: 1000,
    points: [
      { x: 110, y: 438 },
      { x: 315, y: 376 },
      { x: 355, y: 300 },
      { x: 550, y: 266 },
      { x: 892, y: 126 },
      { x: 1024, y: 72 },
    ],
  });
  const [climberPos, setClimberPos] = useState({ x: 892, y: 126, len: 800 });

  // Subtle vertical mountain parallax tied safely to section scroll
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const farRangeY = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const hazeY = useTransform(scrollYProgress, [0, 1], [8, -10]);
  const frontSlopeY = useTransform(scrollYProgress, [0, 1], [-8, 10]);

  // Measure real SVG path coordinates for the 6 checkpoints once mounted / resized
  useLayoutEffect(() => {
    const pathEl = trailPathRef.current;
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;

    const totalLength = pathEl.getTotalLength();
    if (!totalLength) return;

    const points = milestones.map((m) => {
      const pt = pathEl.getPointAtLength(Math.max(0, Math.min(totalLength, m.trailFraction * totalLength)));
      return { x: pt.x, y: pt.y };
    });

    const initialLen = (milestones[activeIdx]?.trailFraction ?? 0.8) * totalLength;
    const initPt = pathEl.getPointAtLength(initialLen);
    climberLenRef.current = initialLen;
    setTrailData({ totalLength, points });
    setClimberPos({ x: initPt.x, y: initPt.y, len: initialLen });
    // Re-measure on initial mount / milestone definition
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate climber smoothly along the winding SVG trail whenever activeIdx changes
  useEffect(() => {
    const pathEl = trailPathRef.current;
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return undefined;

    const totalLength = pathEl.getTotalLength();
    const targetLen = (milestones[activeIdx]?.trailFraction ?? 0) * totalLength;

    if (isMotionDisabled) {
      const pt = pathEl.getPointAtLength(targetLen);
      climberLenRef.current = targetLen;
      setClimberPos({ x: pt.x, y: pt.y, len: targetLen });
      return undefined;
    }

    const startLen = climberLenRef.current;
    if (Math.abs(targetLen - startLen) < 0.5) {
      const pt = pathEl.getPointAtLength(targetLen);
      setClimberPos({ x: pt.x, y: pt.y, len: targetLen });
      return undefined;
    }

    let rafId = 0;
    const duration = 680;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const curLen = startLen + (targetLen - startLen) * eased;
      const pt = pathEl.getPointAtLength(curLen);
      climberLenRef.current = curLen;
      setClimberPos({ x: pt.x, y: pt.y, len: curLen });
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeIdx, isMotionDisabled, milestones]);

  const selectCheckpoint = useCallback(
    (nextIdx, { syncGraph = true, focusList = null } = {}) => {
      const bounded = Math.max(0, Math.min(milestones.length - 1, nextIdx));
      setActiveIdx(bounded);
      if (syncGraph && milestones[bounded]?.defaultPlatform) {
        setGraphPlatform(milestones[bounded].defaultPlatform);
      }
      if (focusList === 'desktop') {
        desktopTabRefs.current[bounded]?.focus();
      } else if (focusList === 'mobile') {
        mobileTabRefs.current[bounded]?.focus();
      }
    },
    [milestones]
  );

  const handleCheckpointKeyDown = (e, idx, focusList) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      selectCheckpoint((idx + 1) % milestones.length, { focusList });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      selectCheckpoint((idx - 1 + milestones.length) % milestones.length, { focusList });
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectCheckpoint(0, { focusList });
    } else if (e.key === 'End') {
      e.preventDefault();
      selectCheckpoint(milestones.length - 1, { focusList });
    }
  };

  const activeMilestone = milestones[activeIdx] || milestones[0];

  // Live / cached / manual / fallback summaries
  const totalContests =
    (Number(leetcode?.contestsAttended) || leetcode?.ratingHistory?.length || 0) +
    (Number(codechef?.contests) || codechef?.ratingHistory?.length || 0) +
    (Number(codeforces?.contests) || codeforces?.ratingHistory?.length || 0);

  const totalSolved =
    (Number(leetcode?.solved?.total) || 0) +
    (Number(codechef?.totalSolved) || 0) +
    (Number(codeforces?.solvedCount) || 0);

  const activeGraphData = useMemo(() => {
    if (graphPlatform === 'codeforces') return codeforces;
    if (graphPlatform === 'codechef') return codechef;
    return leetcode;
  }, [graphPlatform, leetcode, codeforces, codechef]);

  const chartData = activeGraphData?.ratingHistory || [];
  const chartPeak = useMemo(() => {
    if (!chartData.length) return null;
    return chartData.reduce((best, pt) => (pt.rating >= best.rating ? pt : best), chartData[0]);
  }, [chartData]);

  const yVals = chartData.map((d) => Number(d.rating || 0));
  const yMin = yVals.length ? Math.max(0, Math.floor((Math.min(...yVals) - 40) / 50) * 50) : 0;
  const yMax = yVals.length ? Math.ceil((Math.max(...yVals) + 50) / 50) * 50 : 2000;

  const lcStatus = describeSourceStatus(leetcode?.source, leetcode?.lastUpdated);
  const cfStatus = describeSourceStatus(codeforces?.source, codeforces?.lastUpdated);
  const ccStatus = describeSourceStatus(codechef?.source || 'manual', codechef?.lastUpdated);
  const ghStatus = describeSourceStatus(github?.source, github?.lastUpdated);

  const activeSyncDate = formatShortDate(syncedAt) || formatShortDate(leetcode?.lastUpdated) || 'Saved snapshot';
  const fallbackSources = [
    { label: 'LeetCode', status: lcStatus },
    { label: 'Codeforces', status: cfStatus },
    { label: 'GitHub', status: ghStatus },
  ].filter((item) => item.status.tone === 'fallback');

  const climberFracPercent = `${(activeMilestone.trailFraction * 100).toFixed(1)}%`;

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="section-horizon-bottom section-twilight py-12 md:py-16 lg:py-28"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <SectionTitle
            eyebrow={eyebrow}
            headlineLead={headlineLead}
            headlineItalic={headlineItalic}
            variant="fade-left"
          />

          <div className="flex items-center gap-2 font-mono text-xs text-muted pb-2">
            <Mountain className="w-4 h-4 text-coral flex-shrink-0" aria-hidden="true" />
            <span>Select any checkpoint or use arrow keys to climb</span>
          </div>
        </div>

        {/* 1A. DESKTOP / TABLET LAYERED MOUNTAIN CLIMB (>= 640px) */}
        <div className="hidden sm:block">
          <div className="relative glass-card rounded-[24px] overflow-hidden border border-white/[0.08]">
            <div className="relative w-full aspect-[1200/520]">
              <svg
                viewBox="0 0 1200 520"
                className="w-full h-full block select-none"
                role="img"
                aria-label="Layered mountain climb illustration with 6 career checkpoints"
              >
                <defs>
                  <linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#020308" />
                    <stop offset="52%" stopColor="#060B1A" />
                    <stop offset="100%" stopColor="#0B1328" />
                  </linearGradient>

                  <radialGradient id="mt-summit-aura" cx="82%" cy="20%" r="48%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.13" />
                    <stop offset="48%" stopColor="#3B5BDB" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#050816" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="mt-coral-ember" cx="14%" cy="84%" r="36%">
                    <stop offset="0%" stopColor="#E8423F" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#050816" stopOpacity="0" />
                  </radialGradient>

                  <linearGradient id="mt-far-range" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14203B" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#060A18" stopOpacity="0.92" />
                  </linearGradient>

                  <linearGradient id="mt-mid-ridge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111A33" />
                    <stop offset="100%" stopColor="#060B1A" />
                  </linearGradient>

                  <linearGradient id="mt-lit-face" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1D2D52" />
                    <stop offset="55%" stopColor="#111B36" />
                    <stop offset="100%" stopColor="#080F22" />
                  </linearGradient>

                  <linearGradient id="mt-shadow-face" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0B1328" />
                    <stop offset="100%" stopColor="#040712" />
                  </linearGradient>

                  <linearGradient id="mt-snow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.92" />
                    <stop offset="65%" stopColor="#CBD5E1" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#64748B" stopOpacity="0.06" />
                  </linearGradient>

                  <linearGradient id="mt-snow-shadow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#1E293B" stopOpacity="0.05" />
                  </linearGradient>

                  <linearGradient id="mt-haze" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0B1328" stopOpacity="0" />
                    <stop offset="48%" stopColor="#132042" stopOpacity="0.46" />
                    <stop offset="100%" stopColor="#050816" stopOpacity="0" />
                  </linearGradient>

                  <linearGradient id="mt-base-mist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#050816" stopOpacity="0" />
                    <stop offset="55%" stopColor="#070D1F" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#040712" stopOpacity="0.98" />
                  </linearGradient>

                  <filter id="climber-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Sky & atmospheric aura */}
                <rect x="0" y="0" width="1200" height="520" fill="url(#mt-sky)" />
                <rect x="0" y="0" width="1200" height="520" fill="url(#mt-summit-aura)" />
                <rect x="0" y="0" width="1200" height="520" fill="url(#mt-coral-ember)" />

                {/* Subtle alpine starfield */}
                {[
                  [95, 58, 1.1, 0.45],
                  [215, 92, 0.9, 0.3],
                  [345, 44, 1.2, 0.38],
                  [480, 74, 0.85, 0.25],
                  [610, 50, 1.1, 0.35],
                  [750, 40, 1.3, 0.48],
                  [870, 62, 0.9, 0.32],
                  [1120, 48, 1.1, 0.4],
                ].map(([cx, cy, r, op], i) => (
                  <circle key={i} cx={cx} cy={cy} r={r} fill="#E2E8F0" opacity={op} />
                ))}

                {/* Far Alpine Range (subtle parallax layer) */}
                <motion.g style={isMotionDisabled ? undefined : { y: farRangeY }}>
                  <path
                    d="M -20 390 L 95 292 L 175 322 L 268 242 L 348 286 L 442 214 L 535 268 L 635 198 L 725 248 L 835 186 L 945 256 L 1068 176 L 1220 264 L 1220 520 L -20 520 Z"
                    fill="url(#mt-far-range)"
                  />
                </motion.g>

                {/* Atmospheric Distance Haze */}
                <motion.rect
                  style={isMotionDisabled ? undefined : { y: hazeY }}
                  x="0"
                  y="195"
                  width="1200"
                  height="155"
                  fill="url(#mt-haze)"
                />

                {/* Mid Ridge Flank */}
                <path
                  d="M -20 450 L 145 344 L 245 362 L 372 280 L 478 308 L 570 250 L 1220 410 L 1220 520 L -20 520 Z"
                  fill="url(#mt-mid-ridge)"
                />

                {/* Primary Alpine Massif: shadowed west face & sunlit east facets */}
                <path
                  d="M -20 520 L 48 456 L 176 410 L 302 356 L 420 278 L 538 246 L 656 178 L 758 188 L 878 118 L 1024 70 L 1220 218 L 1220 520 Z"
                  fill="url(#mt-shadow-face)"
                />

                {/* Lit Rock Facets giving crisp ridge relief */}
                <path
                  d="M 1024 70 L 972 168 L 932 254 L 1018 338 L 1220 356 L 1220 218 Z"
                  fill="url(#mt-lit-face)"
                  opacity="0.88"
                />
                <path
                  d="M 878 118 L 845 198 L 792 264 L 892 318 L 972 168 L 1024 70 Z"
                  fill="#131E3A"
                  opacity="0.82"
                />
                <path
                  d="M 656 178 L 620 252 L 560 326 L 680 374 L 792 264 L 758 188 Z"
                  fill="#101933"
                  opacity="0.78"
                />
                <path
                  d="M 420 278 L 385 352 L 320 426 L 480 448 L 560 326 L 538 246 Z"
                  fill="#0D162E"
                  opacity="0.74"
                />

                {/* Ridge Crest Edge Lines */}
                <path
                  d="M 48 456 L 176 410 L 302 356 L 420 278 L 538 246 L 656 178 L 758 188 L 878 118 L 1024 70 L 1220 218"
                  fill="none"
                  stroke="rgba(226, 232, 240, 0.16)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 1024 70 L 972 168 L 932 254 L 1018 338"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeWidth="1"
                />

                {/* Realistic Snow Cap & High Alpine Snowfields */}
                <path
                  d="M 1024 70 L 962 110 L 986 124 L 948 164 L 984 148 L 1018 192 L 1044 152 L 1086 184 L 1126 150 L 1024 70 Z"
                  fill="url(#mt-snow)"
                />
                <path
                  d="M 1024 70 L 916 112 L 878 118 L 854 154 L 902 146 L 928 176 L 962 110 Z"
                  fill="url(#mt-snow-shadow)"
                />
                <path
                  d="M 878 118 L 832 148 L 862 160 L 892 142 Z"
                  fill="url(#mt-snow)"
                  opacity="0.72"
                />
                <path
                  d="M 656 178 L 622 204 L 648 210 L 680 184 Z"
                  fill="url(#mt-snow-shadow)"
                  opacity="0.65"
                />

                {/* Mid-slope Mist Veil */}
                <ellipse
                  cx="540"
                  cy="320"
                  rx="480"
                  ry="42"
                  fill="rgba(19, 32, 66, 0.28)"
                />

                {/* Foreground Slope Framing */}
                <motion.g style={isMotionDisabled ? undefined : { y: frontSlopeY }}>
                  <path
                    d="M -20 462 Q 160 428 320 458 T 700 472 T 1220 440 L 1220 535 L -20 535 Z"
                    fill="#040712"
                    opacity="0.96"
                  />
                  <rect x="0" y="420" width="1200" height="105" fill="url(#mt-base-mist)" />
                </motion.g>

                {/* Base Dotted Alpine Route */}
                <path
                  ref={trailPathRef}
                  d={TRAIL_PATH_D}
                  fill="none"
                  stroke="rgba(242, 242, 242, 0.22)"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Active Ascent Trail (lit in Coral up to the climber) */}
                <path
                  d={TRAIL_PATH_D}
                  fill="none"
                  stroke="#E8423F"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeDasharray={trailData.totalLength}
                  strokeDashoffset={Math.max(0, trailData.totalLength - climberPos.len)}
                  opacity="0.9"
                />

                {/* Checkpoint Nodes on Trail */}
                {trailData.points.map((pt, idx) => {
                  const isActive = idx === activeIdx;
                  const isReached = idx <= activeIdx;
                  return (
                    <g key={idx}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 9 : 6}
                        fill={isReached ? '#E8423F' : '#0B1220'}
                        stroke={isActive ? '#FFFFFF' : isReached ? '#F2F2F2' : 'rgba(255,255,255,0.4)'}
                        strokeWidth={isActive ? 2.2 : 1.6}
                      />
                    </g>
                  );
                })}

                {/* Climber Marker riding dynamically along the curved trail */}
                <g
                  transform={`translate(${climberPos.x}, ${climberPos.y})`}
                  filter="url(#climber-glow)"
                >
                  {!isMotionDisabled && (
                    <circle r="15" fill="#E8423F" opacity="0.24">
                      <animate
                        attributeName="r"
                        values="11;18;11"
                        dur="2.4s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.32;0.08;0.32"
                        dur="2.4s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                  <circle r="7.5" fill="#E8423F" stroke="#FFFFFF" strokeWidth="2" />
                  <path
                    d="M 0 -13 L 3.5 -8 L -3.5 -8 Z"
                    fill="#FFFFFF"
                    opacity="0.92"
                  />
                </g>
              </svg>

              {/* Keyboard-Accessible Overlay Pins & Labels matching exact SVG coordinates */}
              <div
                role="tablist"
                aria-label="Journey mountain checkpoints"
                className="absolute inset-0 pointer-events-none"
              >
                {milestones.map((m, idx) => {
                  const pt = trailData.points[idx] || { x: 110, y: 438 };
                  const leftPct = `${(pt.x / 1200) * 100}%`;
                  const topPct = `${(pt.y / 520) * 100}%`;
                  const isActive = idx === activeIdx;
                  const placement = LABEL_POSITIONS[idx] || 'above';

                  return (
                    <button
                      key={m.id}
                      ref={(el) => {
                        desktopTabRefs.current[idx] = el;
                      }}
                      id={`journey-tab-${m.id}`}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      aria-controls={`journey-panel-${m.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectCheckpoint(idx)}
                      onKeyDown={(e) => handleCheckpointKeyDown(e, idx, 'desktop')}
                      style={{ left: leftPct, top: topPct }}
                      aria-label={`Checkpoint ${m.stepNumber}: ${m.phase} (${m.date})`}
                      className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                    >
                      <span
                        className={`hidden md:flex flex-col items-center text-center whitespace-nowrap px-2.5 py-1 rounded-lg border backdrop-blur-md transition-all duration-300 ${
                          placement === 'above'
                            ? 'absolute bottom-[calc(100%-6px)]'
                            : 'absolute top-[calc(100%-6px)]'
                        } ${
                          isActive
                            ? 'bg-coral/20 border-coral/70 text-ink shadow-[0_0_24px_-4px_rgba(232,66,63,0.45)]'
                            : 'bg-[#070B18]/80 border-white/[0.08] text-muted group-hover:text-ink group-hover:border-white/25'
                        }`}
                      >
                        <span className="font-mono text-[10px] leading-tight">
                          <span className="text-coral">{m.stepNumber}</span> · {m.shortLabel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 1B. MOBILE VERTICAL TRAIL (< 640px — works cleanly at 320px & 360px) */}
        <div className="sm:hidden space-y-4">
          <div className="glass-card rounded-[20px] overflow-hidden border border-white/[0.08]">
            <div className="relative h-28 w-full">
              <svg
                viewBox="0 0 360 112"
                className="w-full h-full block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="mob-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#020308" />
                    <stop offset="100%" stopColor="#0B1328" />
                  </linearGradient>
                  <linearGradient id="mob-snow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <rect width="360" height="112" fill="url(#mob-sky)" />
                <path
                  d="M 0 112 L 55 70 L 112 86 L 185 40 L 245 64 L 298 20 L 360 66 L 360 112 Z"
                  fill="#0B142C"
                />
                <path
                  d="M 298 20 L 274 36 L 288 42 L 298 54 L 315 39 L 326 48 L 298 20 Z"
                  fill="url(#mob-snow)"
                />
                <circle cx="298" cy="20" r="3.5" fill="#E8423F" />
              </svg>
              <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between text-xs font-ui tabular-nums">
                <span className="text-muted font-semibold uppercase tracking-[0.06em]">Ascent Trail</span>
                <span className="text-coral font-semibold">
                  Step {activeMilestone.stepNumber} / 06
                </span>
              </div>
            </div>

            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="Journey vertical trail"
              className="relative px-4 py-5 space-y-2.5"
            >
              {/* Continuous vertical ridge rail */}
              <div
                aria-hidden="true"
                className="absolute left-[31px] top-8 bottom-8 w-[2px] bg-white/[0.1]"
              />
              {/* Active coral progress fill */}
              <div
                aria-hidden="true"
                style={{ height: climberFracPercent }}
                className={`absolute left-[31px] top-8 max-h-[calc(100%-4rem)] w-[2px] bg-coral ${
                  isMotionDisabled ? '' : 'transition-[height] duration-500 ease-out'
                }`}
              />

              {milestones.map((m, idx) => {
                const isActive = idx === activeIdx;
                const isReached = idx <= activeIdx;
                return (
                  <button
                    key={m.id}
                    ref={(el) => {
                      mobileTabRefs.current[idx] = el;
                    }}
                    id={`journey-mobile-tab-${m.id}`}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    aria-controls={`journey-panel-${m.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectCheckpoint(idx)}
                    onKeyDown={(e) => handleCheckpointKeyDown(e, idx, 'mobile')}
                    className={`relative z-10 w-full min-h-[48px] pl-10 pr-3.5 py-3 rounded-[14px] border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                      isActive
                        ? 'bg-coral/[0.12] border-coral/60 text-ink'
                        : 'bg-white/[0.02] border-white/[0.06] text-muted hover:text-ink'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-[9px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                        isActive
                          ? 'bg-coral border-white shadow-[0_0_12px_rgba(232,66,63,0.9)]'
                          : isReached
                            ? 'bg-coral border-void'
                            : 'bg-[#0B1220] border-white/35'
                      }`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-ui font-semibold tabular-nums text-xs text-coral">
                        {m.stepNumber} · {m.elevationLabel}
                      </span>
                      <span className="font-ui tabular-nums text-xs text-muted">{m.date}</span>
                    </div>
                    <div className="font-heading text-base font-bold text-ink mt-0.5">
                      {m.phase}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. SELECTED CHECKPOINT DETAIL CARD */}
        <MilestoneDetailCard
          milestone={activeMilestone}
          activeIdx={activeIdx}
          total={milestones.length}
          onPrev={() => selectCheckpoint(activeIdx - 1)}
          onNext={() => selectCheckpoint(activeIdx + 1)}
          panelId={`journey-panel-${activeMilestone.id}`}
        />

        {/* 3. REAL CONTEST STATS, CONTEST GRAPH & SYNC FRESHNESS */}
        <div className="glass-card rounded-[22px] p-5 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
            <div className="space-y-1">
              <div className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
                Verified Journey Telemetry
              </div>
              <p className="font-ui tabular-nums text-xs text-muted">
                Last updated: <span className="text-ink">{activeSyncDate}</span>
                {fallbackSources.length > 0 && (
                  <span className="block text-coral mt-1">
                    Live fetch unavailable for{' '}
                    {fallbackSources.map((s) => `${s.label} (${s.status.note})`).join(' · ')}.
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SourcePill label="CF" status={cfStatus} />
              <SourcePill label="LC" status={lcStatus} />
              <SourcePill label="CC" status={ccStatus} />
              <SourcePill label="GH" status={ghStatus} />

              <button
                type="button"
                onClick={refreshAll}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:px-2.5 lg:py-1 rounded-full border border-white/[0.12] hover:border-coral font-ui font-medium text-xs text-ink hover:text-coral transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* 4 Live/Saved Metric Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="rounded-[16px] border border-white/[0.06] bg-[#0B1220]/50 p-4">
              <div className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
                Contests Attended
              </div>
              <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1 tabular-nums">
                {totalContests}
              </div>
              <div className="font-ui tabular-nums text-xs text-muted mt-1">
                {leetcode?.contestsAttended ?? 0} LC · {codechef?.contests ?? 0} CC ·{' '}
                {codeforces?.contests ?? 0} CF
              </div>
            </div>

            <div className="rounded-[16px] border border-white/[0.06] bg-[#0B1220]/50 p-4">
              <div className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
                Current Ratings
              </div>
              <div className="flex items-center flex-wrap gap-2 mt-1">
                <span className="font-heading text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  {leetcode?.contestRating?.toLocaleString('en-US') || '—'}
                </span>
                {leetcode?.contestRating > 0 && (
                  <LeetCodeTierBadge
                    rating={leetcode.contestRating}
                    topPercent={leetcode.topPercent}
                    size="xs"
                  />
                )}
              </div>
              <div className="font-ui tabular-nums text-xs text-muted mt-1">
                CF {codeforces?.rating ?? '—'} ({codeforces?.rank || 'Unrated'}) · CC{' '}
                {codechef?.rating ?? '—'} ({codechef?.stars ?? '—'}★)
              </div>
            </div>

            <div className="rounded-[16px] border border-white/[0.06] bg-[#0B1220]/50 p-4">
              <div className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
                Problems Solved
              </div>
              <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1 tabular-nums">
                {totalSolved.toLocaleString('en-US')}
              </div>
              <div className="font-ui tabular-nums text-xs text-muted mt-1">
                LC {leetcode?.solved?.total ?? 0} + CC {codechef?.totalSolved ?? 0} + CF{' '}
                {codeforces?.solvedCount ?? 0}
              </div>
            </div>

            <div className="rounded-[16px] border border-white/[0.06] bg-[#0B1220]/50 p-4">
              <div className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
                Max Active Streak
              </div>
              <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1 tabular-nums">
                {leetcode?.maxStreak ? `${leetcode.maxStreak}d` : '—'}
              </div>
              <div className="font-ui tabular-nums text-xs text-muted mt-1">
                LeetCode · {leetcode?.activeDays ?? 0} active days (1Y)
              </div>
            </div>
          </div>

          {/* Real Contest-History Rating Graph */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-heading text-base sm:text-lg font-bold text-ink">
                  Contest Rating Progression ({activeGraphData?.platform || 'LeetCode'})
                </h4>
                <p className="font-mono text-xs text-muted">
                  Plotted strictly from actual rated contests ({chartData.length} rounds)
                </p>
              </div>

              <div role="tablist" aria-label="Journey rating graph platform" className="flex flex-wrap gap-2">
                {[
                  { id: 'leetcode', label: 'LeetCode' },
                  { id: 'codeforces', label: 'Codeforces' },
                  { id: 'codechef', label: 'CodeChef' },
                ].map((tab) => {
                  const selected = graphPlatform === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setGraphPlatform(tab.id)}
                      className={`inline-flex items-center justify-center min-h-[44px] lg:min-h-0 px-3.5 py-2 lg:py-1.5 rounded-full border font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                        selected
                          ? 'bg-coral text-white border-coral'
                          : 'bg-white/[0.025] border-white/[0.08] text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {chartData.length > 0 ? (
              <div
                className="w-full h-56 sm:h-64"
                aria-label={`${activeGraphData?.platform || 'LeetCode'} contest rating progression chart`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 16, right: 16, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`journey-grad-${graphPlatform}`} x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor={GRAPH_ACCENTS[graphPlatform] || '#E8423F'}
                          stopOpacity={0.26}
                        />
                        <stop
                          offset="100%"
                          stopColor={GRAPH_ACCENTS[graphPlatform] || '#E8423F'}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1a2238" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#8A8A8A"
                      tick={{ fill: '#8A8A8A', fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: '#232C47' }}
                      minTickGap={26}
                    />
                    <YAxis
                      domain={[yMin, yMax]}
                      stroke="#8A8A8A"
                      tick={{ fill: '#8A8A8A', fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: '#232C47' }}
                      width={44}
                    />
                    <Tooltip content={<ContestTooltip />} />
                    <Area
                      type="linear"
                      dataKey="rating"
                      stroke="#F2F2F2"
                      strokeWidth={2}
                      fill={`url(#journey-grad-${graphPlatform})`}
                      dot={{ r: 2.5, fill: '#F2F2F2', stroke: '#050816', strokeWidth: 1 }}
                      isAnimationActive={!isMotionDisabled}
                      activeDot={{
                        r: 5,
                        fill: GRAPH_ACCENTS[graphPlatform] || '#E8423F',
                        stroke: '#050816',
                        strokeWidth: 2,
                      }}
                    />
                    {chartPeak && (
                      <ReferenceDot
                        x={chartPeak.date}
                        y={chartPeak.rating}
                        r={5}
                        fill={GRAPH_ACCENTS[graphPlatform] || '#E8423F'}
                        stroke="#050816"
                        strokeWidth={2}
                        label={{
                          value: `Peak ${chartPeak.rating}`,
                          position: 'top',
                          fill: GRAPH_ACCENTS[graphPlatform] || '#E8423F',
                          fontSize: 11,
                        }}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="rounded-[14px] border border-white/[0.06] p-5 text-sm font-mono text-muted">
                No contest history available yet for {activeGraphData?.platform || graphPlatform}.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useCardTilt } from '../utils/useInteractiveMotion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceArea,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { CODECHEF_DATA, CODEFORCES_STATIC } from '../data/cpData';
import { usePortfolioStats } from '../context/StatsContext';
import LeetCodeTierBadge from './LeetCodeTierBadge';

const PLATFORM_ACCENTS = {
  leetcode: '#E8423F',
  codechef: '#38BDF8',
  codeforces: '#22C55E',
};

const GRAPH_REVEAL_DURATION_MS = 3500;
const playedCodingGraphs = new Set();

function applyClipToPlotLayers(wrap, clipValue) {
  if (!wrap) return;
  const targets = wrap.querySelectorAll('.recharts-area, .recharts-reference-dot');
  targets.forEach((el) => {
    el.style.clipPath = clipValue;
  });
}

/**
 * Triggers a single 3.5s left-to-right clip reveal when ~40% of the graph enters view.
 * Plays once per page visit, keeps axes/labels visible, and respects reduced motion.
 */
function useChartScrollReveal({ graphKey, reduced, ratingTarget = null, onRatingFrame = null }) {
  const wrapRef = useRef(null);
  const onRatingFrameRef = useRef(onRatingFrame);
  onRatingFrameRef.current = onRatingFrame;
  const ratingTargetRef = useRef(ratingTarget);
  ratingTargetRef.current = ratingTarget;

  const [revealState, setRevealState] = useState(() =>
    reduced || playedCodingGraphs.has(graphKey) ? 'done' : 'pending'
  );

  // Sync state when switching between platforms or toggling reduced motion
  useEffect(() => {
    if (reduced || playedCodingGraphs.has(graphKey)) {
      playedCodingGraphs.add(graphKey);
      applyClipToPlotLayers(wrapRef.current, '');
      setRevealState('done');
      if (ratingTargetRef.current != null && onRatingFrameRef.current) {
        onRatingFrameRef.current(ratingTargetRef.current);
      }
      return;
    }
    setRevealState('pending');
  }, [graphKey, reduced]);

  useEffect(() => {
    if (reduced || playedCodingGraphs.has(graphKey)) return undefined;
    const el = wrapRef.current;
    if (!el) return undefined;

    let rafId = 0;
    let cancelled = false;

    const startReveal = () => {
      if (cancelled || playedCodingGraphs.has(graphKey)) return;
      playedCodingGraphs.add(graphKey);

      // Apply full right-clip before unhiding plotted curve/area/dots to prevent any flash
      applyClipToPlotLayers(el, 'inset(-24px 100% -12px -6px)');
      setRevealState('drawing');

      const startTime = performance.now();
      const tick = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - startTime) / GRAPH_REVEAL_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 2.4);

        const svg = el.querySelector('svg.recharts-surface');
        if (svg) {
          const svgRect = svg.getBoundingClientRect();
          const grid = el.querySelector('.recharts-cartesian-grid');
          const gridRect = grid ? grid.getBoundingClientRect() : null;
          const plotLeft = gridRect ? Math.max(0, gridRect.left - svgRect.left) : 2;
          const plotWidth = gridRect ? Math.max(1, gridRect.width) : Math.max(1, svgRect.width - 4);
          const revealRightX = plotLeft + (plotWidth + 8) * eased - 4;
          const rightClipPx = Math.max(0, svgRect.width - revealRightX);
          applyClipToPlotLayers(el, `inset(-24px ${rightClipPx.toFixed(1)}px -12px -6px)`);
        }

        if (ratingTargetRef.current != null && onRatingFrameRef.current) {
          onRatingFrameRef.current(Math.round(ratingTargetRef.current * eased));
        }

        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          applyClipToPlotLayers(el, '');
          if (ratingTargetRef.current != null && onRatingFrameRef.current) {
            onRatingFrameRef.current(ratingTargetRef.current);
          }
          setRevealState('done');
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined') {
      startReveal();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.intersectionRatio >= 0.4) {
          observer.disconnect();
          startReveal();
        }
      },
      { threshold: [0, 0.4] }
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [graphKey, reduced]);

  return { wrapRef, revealState };
}

function PlatformLogo({ platform }) {
  if (platform === 'LeetCode') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M14.5 4.5L7 12l7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.5 12h9" strokeLinecap="round" />
      </svg>
    );
  }
  if (platform === 'CodeChef') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M8.5 13.5c1 1.5 6 1.5 7 0" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-muted" fill="currentColor" aria-hidden="true">
      <rect x="4" y="10" width="3.5" height="9" rx="1" />
      <rect x="10.25" y="5" width="3.5" height="14" rx="1" />
      <rect x="16.5" y="8" width="3.5" height="11" rx="1" />
    </svg>
  );
}

function CountUpNumber({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) {
      setDisplay(value);
      return undefined;
    }
    let raf;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-US')}
    </span>
  );
}

function RatingTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const isNeg = String(pt.delta).startsWith('-');
  return (
    <div className="bg-[#0A0A0A] border border-[#222222] px-3.5 py-2.5 rounded-sm text-xs shadow-lg">
      <div className="font-heading font-medium text-ink mb-1">{pt.contest}</div>
      <div className="font-mono text-muted text-[11px] mb-1.5">{pt.date}</div>
      <div className="flex items-center justify-between gap-4 font-ui tabular-nums">
        <span className="text-muted">Rank #{pt.rank}</span>
        <span className={isNeg ? 'text-coral' : 'text-emerald-400'}>{pt.delta}</span>
        <span className="text-ink font-semibold">{pt.rating}</span>
      </div>
    </div>
  );
}

function SubmissionHeatmap({ cells, titleNote }) {
  const [hovered, setHovered] = useState(null);

  const levelBg = {
    0: '#141414',
    1: '#262626',
    2: '#404040',
    3: '#737373',
    4: '#E8423F',
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="font-mono text-[11px] text-muted">{titleNote}</span>
        <span className="font-mono text-[11px] text-ink min-h-[16px]">
          {hovered ? `${hovered.count} submissions on ${hovered.date}` : 'Hover a day cell'}
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid grid-flow-col grid-rows-7 auto-cols-fr lg:auto-cols-auto gap-[1px] sm:gap-[2px] lg:gap-[3px] w-full lg:min-w-[680px]"
          role="img"
          aria-label="52-week submission activity heatmap"
        >
          {cells.map((cell) => (
            <button
              key={cell.date}
              type="button"
              onMouseEnter={() => setHovered(cell)}
              onFocus={() => setHovered(cell)}
              aria-label={`${cell.count} submissions on ${cell.date}`}
              style={{ backgroundColor: levelBg[cell.level] }}
              className="w-full aspect-square lg:w-[11px] lg:h-[11px] lg:aspect-auto rounded-[2px] border border-[#1d1d1d] focus:outline-none focus:ring-1 focus:ring-coral"
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 font-mono text-[10px] text-muted">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((lvl) => (
          <span
            key={lvl}
            style={{ backgroundColor: levelBg[lvl] }}
            className="w-2.5 h-2.5 rounded-[2px] border border-[#222]"
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

function TopicBars({ topics, note }) {
  const max = Math.max(...topics.map((t) => t.count), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted">
          Top 8 Topics / Tags
        </h4>
        <span className="font-ui font-semibold text-[10px] tracking-[0.06em] text-muted uppercase">{note}</span>
      </div>
      <div className="space-y-2.5">
        {topics.map((t) => (
          <div key={t.name} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-ink">{t.name}</span>
              <span className="font-ui tabular-nums text-muted">{t.count}</span>
            </div>
            <div className="w-full h-1.5 bg-[#151515] rounded-full overflow-hidden">
              <div
                style={{ width: `${(t.count / max) * 100}%` }}
                className="h-full bg-[#F2F2F2]/80 rounded-full transition-all duration-500"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function filterByRange(history, range) {
  if (!history.length || range === 'All') return history;
  const latest = new Date(history[history.length - 1].date);
  const months = range === '3M' ? 3 : range === '6M' ? 6 : 12;
  const cutoff = new Date(latest);
  cutoff.setMonth(cutoff.getMonth() - months);
  const filtered = history.filter((item) => new Date(item.date) >= cutoff);
  return filtered.length >= 2 ? filtered : history;
}

function DetailedPlatformView({ platformKey, leetcode, codechef, cfData, cfLoading }) {
  const [range, setRange] = useState('All');
  const [showAllContests, setShowAllContests] = useState(false);
  const reduced = useReducedMotion();
  const chartReveal = useChartScrollReveal({
    graphKey: `detail-${platformKey}`,
    reduced: Boolean(reduced),
  });

  const data = useMemo(() => {
    if (platformKey === 'leetcode') return leetcode;
    if (platformKey === 'codechef') return codechef;
    return cfData;
  }, [platformKey, leetcode, codechef, cfData]);

  const accent = PLATFORM_ACCENTS[platformKey] || '#E8423F';

  const chartData = useMemo(
    () => filterByRange(data.ratingHistory || [], range),
    [data.ratingHistory, range]
  );

  const maxPoint = useMemo(() => {
    if (!chartData.length) return null;
    return chartData.reduce((best, curr) => (curr.rating >= best.rating ? curr : best), chartData[0]);
  }, [chartData]);

  const tableRows = useMemo(() => {
    const rev = [...(data.ratingHistory || [])].reverse();
    return showAllContests ? rev : rev.slice(0, 10);
  }, [data.ratingHistory, showAllContests]);

  if (platformKey === 'codeforces' && cfLoading) {
    return (
      <div className="space-y-4 animate-pulse" aria-busy="true">
        <div className="h-72 bg-surface border border-hairline rounded-sm" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-48 bg-surface border border-hairline rounded-sm" />
          <div className="h-48 bg-surface border border-hairline rounded-sm" />
        </div>
      </div>
    );
  }

  const yValues = chartData.map((d) => d.rating);
  const yMin = yValues.length ? Math.max(0, Math.floor((Math.min(...yValues) - 35) / 25) * 25) : 0;
  const yMax = yValues.length ? Math.ceil((Math.max(...yValues) + 45) / 25) * 25 : 2000;

  return (
    <div className="space-y-6">
      <p className="sr-only">
        {data.platform} detailed rating chart, breakdown, topic bars, submission heatmap, and contest history.
      </p>

      {/* 1. RATING GRAPH */}
      <div className="glass-card rounded-[20px] p-4 sm:p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <h3 className="font-heading text-lg font-bold text-ink">
                {data.platform} Rating Progression
              </h3>
              {platformKey === 'leetcode' && (
                <>
                  <LeetCodeTierBadge
                    rating={data.contestRating}
                    topPercent={data.topPercent}
                    size="sm"
                  />
                  <span className="font-mono text-[11px] px-2 py-0.5 bg-coral/15 text-coral rounded-sm">
                    Top {data.topPercent}%
                  </span>
                </>
              )}
              <span className="font-mono text-[10px] px-2 py-0.5 border border-hairline text-muted rounded-sm">
                {data.source === 'live'
                  ? 'Live API'
                  : data.source === 'cached'
                    ? 'Cached'
                    : data.source === 'manual'
                      ? 'Manual JSON'
                      : 'Saved snapshot'}
              </span>
            </div>
            <p className="font-mono text-sm lg:text-[11px] text-muted mt-1">
              {data.platform} contest history · Peak marked on curve
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-1.5" role="group" aria-label="Chart time range">
            {['3M', '6M', '1Y', 'All'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 font-mono text-xs px-3 py-2 lg:px-2.5 lg:py-1 rounded-sm border transition-colors ${
                  range === r
                    ? 'border-coral text-coral bg-coral/10'
                    : 'border-hairline text-muted hover:text-ink'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={chartReveal.wrapRef}
          data-chart-reveal={chartReveal.revealState}
          className="w-full h-56 sm:h-64 lg:h-72"
          aria-label={`${data.platform} rating chart`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 14, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${platformKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accent} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1a1a1a" strokeDasharray="3 3" vertical={false} />

              {/* Subtle Codeforces Rank Bands (only those intersecting visible Y-domain) */}
              {platformKey === 'codeforces' &&
                CODEFORCES_STATIC.rankBands
                  .filter((band) => band.y2 > yMin && band.y1 < yMax)
                  .map((band, i) => (
                    <ReferenceArea
                      key={band.label}
                      y1={Math.max(yMin, band.y1)}
                      y2={Math.min(yMax, band.y2)}
                      fill={i % 2 === 0 ? '#ffffff' : '#8A8A8A'}
                      fillOpacity={0.025}
                      label={{
                        value: band.label,
                        position: 'insideTopRight',
                        fill: '#666666',
                        fontSize: 10,
                      }}
                    />
                  ))}

              {/* Subtle CodeChef Star Bands (only those intersecting visible Y-domain) */}
              {platformKey === 'codechef' &&
                (codechef.starBands || CODECHEF_DATA.starBands)
                  .filter((band) => band.y2 > yMin && band.y1 < yMax)
                  .map((band, i) => (
                    <ReferenceArea
                      key={band.label}
                      y1={Math.max(yMin, band.y1)}
                      y2={Math.min(yMax, band.y2)}
                      fill={i % 2 === 0 ? '#ffffff' : '#8A8A8A'}
                      fillOpacity={0.025}
                      label={{
                        value: band.label,
                        position: 'insideTopRight',
                        fill: '#666666',
                        fontSize: 10,
                      }}
                    />
                  ))}

              <XAxis
                dataKey="date"
                stroke="#8A8A8A"
                tick={{ fill: '#8A8A8A', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#222222' }}
                minTickGap={28}
              />
              <YAxis
                domain={[yMin, yMax]}
                stroke="#8A8A8A"
                tick={{ fill: '#8A8A8A', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#222222' }}
                width={44}
              />
              <Tooltip content={<RatingTooltip />} />
              <Area
                type="linear"
                dataKey="rating"
                stroke="#F2F2F2"
                strokeWidth={2}
                dot={{ r: 2.5, fill: '#F2F2F2', stroke: '#0A0A0A', strokeWidth: 1 }}
                fill={`url(#grad-${platformKey})`}
                isAnimationActive={false}
                activeDot={{ r: 5, fill: accent, stroke: '#0A0A0A', strokeWidth: 2 }}
              />
              {maxPoint && (
                <ReferenceDot
                  x={maxPoint.date}
                  y={maxPoint.rating}
                  r={5}
                  fill={accent}
                  stroke="#0A0A0A"
                  strokeWidth={2}
                  label={{
                    value: `Max ${maxPoint.rating}`,
                    position: 'top',
                    fill: accent,
                    fontSize: 11,
                  }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. PROBLEMS SOLVED BREAKDOWN & 3. TOPIC STRENGTH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-[20px] p-4 sm:p-5 lg:p-6">
          <h4 className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted mb-4">
            Problems Solved Breakdown
          </h4>

          {platformKey === 'leetcode' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Easy', value: leetcode.solved.easy },
                        { name: 'Medium', value: leetcode.solved.medium },
                        { name: 'Hard', value: leetcode.solved.hard },
                      ]}
                      dataKey="value"
                      innerRadius={46}
                      outerRadius={68}
                      stroke="#111111"
                      strokeWidth={3}
                      isAnimationActive={!reduced}
                    >
                      <Cell fill="#737373" />
                      <Cell fill="#D4D4D4" />
                      <Cell fill="#E8423F" />
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0A0A',
                        borderColor: '#222222',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3 text-base lg:text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-muted">Easy</span>
                  <span className="font-ui text-ink">
                    {leetcode.solved.easy.toLocaleString('en-US')} / {leetcode.totals.easy.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Medium</span>
                  <span className="font-ui text-ink">
                    {leetcode.solved.medium.toLocaleString('en-US')} / {leetcode.totals.medium.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-coral">Hard</span>
                  <span className="font-ui text-ink">
                    {leetcode.solved.hard.toLocaleString('en-US')} / {leetcode.totals.hard.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="pt-2 border-t border-hairline flex justify-between">
                  <span className="text-ink font-medium">Total Solved</span>
                  <span className="font-ui text-ink font-semibold">
                    {leetcode.solved.total.toLocaleString('en-US')} / {leetcode.totals.all.toLocaleString('en-US')}
                  </span>
                </div>
                {Number(leetcode.attempting) > 0 && (
                  <div className="font-ui text-[11px] text-muted">
                    {leetcode.attempting} attempting
                  </div>
                )}
              </div>
            </div>
          )}

          {platformKey === 'codechef' && (
            <div className="space-y-4">
              <div className="bg-canvas border border-hairline rounded-sm p-5">
                <div className="font-heading text-4xl font-bold text-ink tabular-nums">
                  {(codechef.totalSolved ?? 0).toLocaleString('en-US')}
                </div>
                <div className="text-xs text-muted mt-1">
                  Total problems solved on CodeChef ({codechef.division} · {codechef.league})
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-base lg:text-xs tabular-nums">
                <div className="bg-canvas border border-hairline rounded-sm p-3">
                  <div className="text-muted">Global Rank</div>
                  <div className="font-ui text-ink mt-1">
                    #{(codechef.globalRank ?? 0).toLocaleString('en-US')}
                  </div>
                </div>
                <div className="bg-canvas border border-hairline rounded-sm p-3">
                  <div className="text-muted">Country Rank</div>
                  <div className="font-ui text-ink mt-1">
                    #{(codechef.countryRank ?? 0).toLocaleString('en-US')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {platformKey === 'codeforces' && (
            <div>
              {cfData.difficultyBuckets && cfData.difficultyBuckets.length > 0 ? (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cfData.difficultyBuckets}>
                      <CartesianGrid stroke="#1a1a1a" vertical={false} />
                      <XAxis dataKey="bucket" tick={{ fill: '#8A8A8A', fontSize: 11 }} axisLine={{ stroke: '#222' }} />
                      <YAxis tick={{ fill: '#8A8A8A', fontSize: 11 }} axisLine={{ stroke: '#222' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A0A0A',
                          borderColor: '#222222',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" fill="#E8423F" radius={[3, 3, 0, 0]} isAnimationActive={!reduced} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="bg-canvas border border-hairline rounded-sm p-5 text-xs text-muted leading-relaxed">
                  Difficulty buckets populate automatically when live Codeforces <code className="font-code text-ink">user.status</code> loads. Current fallback rank: <span className="text-ink">{cfData.rank} ({cfData.rating})</span>.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="glass-card rounded-[20px] p-5 sm:p-6">
          <TopicBars
            topics={data.topTopics || []}
            note={data.source === 'live' ? `Live ${data.platform} Tags` : 'Synced Tags'}
          />
        </div>
      </div>

      {/* 4. SUBMISSION HEATMAP */}
      <div className="glass-card rounded-[20px] p-4 sm:p-5 lg:p-6">
        <SubmissionHeatmap
          cells={data.heatmap || []}
          titleNote={
            platformKey === 'leetcode'
              ? `${leetcode.submissionsPastYear.toLocaleString('en-US')} submissions in past year · ${leetcode.activeDays} active days · Max streak ${leetcode.maxStreak}`
              : `${data.platform} submission cadence (past 12 months)`
          }
        />
      </div>

      {/* 5. CONTEST HISTORY TABLE */}
      <div className="glass-card rounded-[20px] p-4 sm:p-5 lg:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h4 className="font-ui font-semibold text-xs uppercase tracking-[0.06em] text-muted tabular-nums">
            Contest History ({data.ratingHistory.length})
          </h4>
          {data.ratingHistory.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllContests((p) => !p)}
              className="inline-flex items-center min-h-[44px] lg:min-h-0 px-2 font-ui font-medium text-xs text-coral hover:underline"
            >
              {showAllContests ? 'Show last 10' : 'Show all'}
            </button>
          )}
        </div>

        {/* Stacked cards on narrow mobile (< md) so no horizontal scrolling is needed */}
        <div className="md:hidden space-y-3">
          {tableRows.map((row, idx) => {
            const isNeg = String(row.delta).startsWith('-');
            return (
              <div key={`m-${row.contest}-${idx}`} className="border-b border-hairline/60 pb-3 last:border-none last:pb-0 space-y-1">
                <div className="text-base text-ink font-medium">{row.contest}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-ui tabular-nums">
                  <span className="text-muted">{row.date} · #{row.rank}</span>
                  <div className="flex items-center gap-3">
                    <span className={isNeg ? 'text-coral' : 'text-emerald-400'}>{row.delta}</span>
                    <span className="text-ink font-semibold">{row.rating}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-base lg:text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-hairline font-ui font-semibold text-[11px] uppercase tracking-[0.06em] text-muted">
                <th className="py-2.5 pr-4">Contest</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Rank</th>
                <th className="py-2.5 pr-4">Change</th>
                <th className="py-2.5">Rating</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, idx) => {
                const isNeg = String(row.delta).startsWith('-');
                return (
                  <tr key={`${row.contest}-${idx}`} className="border-b border-hairline/60 last:border-none">
                    <td className="py-2.5 pr-4 text-ink font-medium">{row.contest}</td>
                    <td className="py-2.5 pr-4 font-ui tabular-nums text-muted">{row.date}</td>
                    <td className="py-2.5 pr-4 font-ui tabular-nums text-muted">#{row.rank}</td>
                    <td className={`py-2.5 pr-4 font-ui tabular-nums ${isNeg ? 'text-coral' : 'text-emerald-400'}`}>
                      {row.delta}
                    </td>
                    <td className="py-2.5 font-ui tabular-nums text-ink">{row.rating}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. HIGHLIGHTS ROW & BADGES */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {data.badges.map((badge) => (
          <div key={badge.name} className="glass-card rounded-[18px] p-4">
            <div className="font-heading text-base lg:text-sm font-bold text-ink">{badge.name}</div>
            <div className="text-base lg:text-xs text-muted mt-1">{badge.detail}</div>
          </div>
        ))}
      </div>

      {platformKey === 'leetcode' && (
        <div className="glass-card rounded-[18px] px-4 py-3 flex flex-wrap gap-x-8 gap-y-2 text-base lg:text-xs font-ui tabular-nums text-muted">
          <span>
            Global Rank:{' '}
            <strong className="text-ink">
              {leetcode.globalRank.toLocaleString('en-US')} / {leetcode.globalTotal.toLocaleString('en-US')}
            </strong>
          </span>
          <span>
            Contests Attended: <strong className="text-ink">{leetcode.contestsAttended}</strong>
          </span>
          <span>
            Profile Rank: <strong className="text-ink">{leetcode.profileRank.toLocaleString('en-US')}</strong>
          </span>
        </div>
      )}

      {/* 7. VIEW FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline text-base lg:text-xs text-muted">
        <span className="font-mono">Last updated: {data.lastUpdated}</span>
        {platformKey !== 'codeforces' && data.url && (
          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-2 py-2 lg:p-0 text-ink hover:text-coral transition-colors"
          >
            <span>View full profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

function SummaryMetricCard({ card, reduced, onSelect }) {
  const tilt = useCardTilt(2);
  const ratingNumRef = useRef(null);
  const sparkReveal = useChartScrollReveal({
    graphKey: `spark-${card.key}`,
    reduced: Boolean(reduced),
    ratingTarget: card.rating,
    onRatingFrame: (val) => {
      if (ratingNumRef.current) {
        ratingNumRef.current.textContent = Number(val).toLocaleString('en-US');
      }
    },
  });

  useEffect(() => {
    if ((reduced || sparkReveal.revealState === 'done') && ratingNumRef.current) {
      ratingNumRef.current.textContent = card.rating.toLocaleString('en-US');
    }
  }, [card.rating, reduced, sparkReveal.revealState]);

  return (
    <article
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="glass-card rounded-[20px] p-6 flex flex-col justify-between gap-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.06] mb-4">
          <div className="flex items-center gap-2">
            <PlatformLogo platform={card.platform} />
            <h3 className="font-heading text-lg font-bold text-ink">{card.platform}</h3>
          </div>
          {card.url && (
            <a
              href={card.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 font-mono text-xs lg:text-[11px] px-3 py-2 lg:px-2.5 lg:py-1 border border-white/[0.08] hover:border-coral rounded-md text-muted hover:text-ink transition-colors"
            >
              View Profile
            </a>
          )}
        </div>

        <div className="font-mono text-xs text-muted mb-2">@{card.username}</div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div
            ref={ratingNumRef}
            data-summary-rating={card.key}
            className="font-heading text-3xl font-bold text-ink tabular-nums"
          >
            {(reduced || sparkReveal.revealState === 'done' ? card.rating : 0).toLocaleString('en-US')}
          </div>
          {card.key === 'leetcode' && (
            <LeetCodeTierBadge
              rating={card.rating}
              topPercent={card.topPercent}
              size="xs"
            />
          )}
        </div>
        <div className="flex items-center justify-between text-base lg:text-xs tabular-nums text-muted mt-2">
          <span>Max: {card.maxRating.toLocaleString('en-US')}</span>
          <span style={{ color: card.accent }}>{card.rank}</span>
        </div>
        <div className="font-ui tabular-nums text-xs lg:text-[11px] text-muted mt-1">{card.contests} contests</div>

        {/* Sparkline with true dataMin -> dataMax slope */}
        <div
          ref={sparkReveal.wrapRef}
          data-chart-reveal={sparkReveal.revealState}
          className="h-16 mt-4"
          aria-hidden="true"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={card.history} margin={{ top: 4, right: 2, left: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={`spark-${card.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={card.accent} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={card.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={['dataMin - 20', 'dataMax + 15']} />
              <Area
                type="linear"
                dataKey="rating"
                stroke="#F2F2F2"
                strokeWidth={1.75}
                fill={`url(#spark-${card.key})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(card.key)}
        className="btn-sheen inline-flex items-center justify-center w-full min-h-[44px] lg:min-h-0 py-3 lg:py-2.5 bg-white/[0.02] border border-white/[0.07] hover:border-white/[0.16] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.16)] text-ink text-base lg:text-xs font-medium rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
      >
        <span className="relative z-10">View details</span>
      </button>
    </article>
  );
}

export default function CodingPanel() {
  const [activeTab, setActiveTab] = useState('all');
  const {
    leetcode,
    codechef,
    codeforces: cfData,
    loading: cfLoading,
    refreshing,
    refreshAll,
  } = usePortfolioStats();
  const reduced = useReducedMotion();

  const totalSolved =
    (leetcode.solved?.total || 0) +
    (codechef.totalSolved || 0) +
    (typeof cfData.solvedCount === 'number' ? cfData.solvedCount : 0);

  const totalContests =
    (leetcode.contestsAttended || 0) + (codechef.contests || 0) + (cfData.contests || 0);

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'leetcode', label: 'LeetCode' },
    { id: 'codechef', label: 'CodeChef' },
    { id: 'codeforces', label: 'Codeforces' },
  ];

  const summaryCards = [
    {
      key: 'leetcode',
      platform: 'LeetCode',
      username: leetcode.username,
      url: leetcode.url,
      rating: leetcode.contestRating,
      maxRating: leetcode.maxRating,
      topPercent: leetcode.topPercent,
      rank: `Top ${leetcode.topPercent}%`,
      contests: leetcode.contestsAttended,
      history: leetcode.ratingHistory,
      accent: PLATFORM_ACCENTS.leetcode,
    },
    {
      key: 'codechef',
      platform: 'CodeChef',
      username: codechef.username,
      url: codechef.url,
      rating: codechef.rating,
      maxRating: codechef.maxRating,
      rank: `${codechef.stars}★ (${codechef.division})`,
      contests: codechef.contests,
      history: codechef.ratingHistory,
      accent: PLATFORM_ACCENTS.codechef,
    },
    {
      key: 'codeforces',
      platform: 'Codeforces',
      username: cfData.handle,
      url: null,
      rating: cfData.rating,
      maxRating: cfData.maxRating,
      rank: cfData.rank,
      contests: cfData.contests,
      history: cfData.ratingHistory,
      accent: PLATFORM_ACCENTS.codeforces,
    },
  ];

  return (
    <div className="space-y-6">
      {/* A. Overview Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted">
            Total Solved
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5 tabular-nums">
            <CountUpNumber value={totalSolved} />
            <span className="text-coral">+</span>
          </div>
          <div className="font-ui tabular-nums text-sm lg:text-[11px] text-muted mt-1">
            LC {leetcode.solved.total} + CC {codechef.totalSolved}
            {cfData.solvedCount ? ` + CF ${cfData.solvedCount}` : ''}
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted">
            Total Contests
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5 tabular-nums">
            <CountUpNumber value={totalContests} />
          </div>
          <div className="font-ui tabular-nums text-sm lg:text-[11px] text-muted mt-1">
            {leetcode.contestsAttended} LC + {codechef.contests} CC + {cfData.contests} CF
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted">
            Highest Rating
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-1.5">
            <div className="font-heading text-2xl sm:text-3xl font-bold text-ink tabular-nums">
              <CountUpNumber value={leetcode.contestRating} />
            </div>
            <LeetCodeTierBadge
              rating={leetcode.contestRating}
              topPercent={leetcode.topPercent}
              size="xs"
            />
          </div>
          <div className="font-ui tabular-nums text-sm lg:text-[11px] text-coral mt-1">
            LeetCode · Top {leetcode.topPercent}%
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-ui font-semibold text-xs lg:text-[11px] uppercase tracking-[0.06em] text-muted">
            Active Days (1Y)
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5 tabular-nums">
            <CountUpNumber value={leetcode.activeDays} />
          </div>
          <div className="font-ui tabular-nums text-sm lg:text-[11px] text-muted mt-1">
            LeetCode · {leetcode.maxStreak}d max streak
          </div>
        </div>
      </div>

      {/* B. Accessible Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Coding platforms" className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center min-h-[44px] lg:min-h-0 px-4 py-2.5 lg:py-1.5 text-sm lg:text-xs font-mono rounded-full border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                  active
                    ? 'bg-coral text-white border-coral/80 shadow-[0_0_22px_-6px_rgba(232,66,63,0.32)]'
                    : 'bg-white/[0.025] border-white/[0.06] text-muted hover:text-ink hover:border-white/[0.14]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-2 py-2 lg:p-0 text-sm lg:text-xs font-mono text-muted hover:text-coral transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Syncing...' : 'Refresh stats'}</span>
        </button>
      </div>

      {/* C / D. Tab Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'all' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {summaryCards.map((card) => (
                <SummaryMetricCard
                  key={card.key}
                  card={card}
                  reduced={reduced}
                  onSelect={setActiveTab}
                />
              ))}
            </div>
          ) : (
            <DetailedPlatformView
              platformKey={activeTab}
              leetcode={leetcode}
              codechef={codechef}
              cfData={cfData}
              cfLoading={cfLoading && activeTab === 'codeforces'}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

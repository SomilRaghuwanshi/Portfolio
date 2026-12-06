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
import { CODECHEF_DATA, CODEFORCES_STATIC, LEETCODE_DATA } from '../data/cpData';
import { fetchCodeforcesProfile } from '../utils/codeforcesApi';
import khabibBg from '../assets/khabib-bg.webp';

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
      <div className="flex items-center justify-between gap-4 font-mono">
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
          className="grid grid-flow-col grid-rows-7 gap-[3px] min-w-[680px]"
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
              className="w-[11px] h-[11px] rounded-[2px] border border-[#1d1d1d] focus:outline-none focus:ring-1 focus:ring-coral"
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
        <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
          Top 8 Topics / Tags
        </h4>
        <span className="font-mono text-[10px] text-muted uppercase">{note}</span>
      </div>
      <div className="space-y-2.5">
        {topics.map((t) => (
          <div key={t.name} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-ink">{t.name}</span>
              <span className="font-mono text-muted">{t.count}</span>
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

function DetailedPlatformView({ platformKey, cfData, cfLoading }) {
  const [range, setRange] = useState('All');
  const [showAllContests, setShowAllContests] = useState(false);
  const reduced = useReducedMotion();

  const data = useMemo(() => {
    if (platformKey === 'leetcode') return LEETCODE_DATA;
    if (platformKey === 'codechef') return CODECHEF_DATA;
    return cfData;
  }, [platformKey, cfData]);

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
      <div className="glass-card rounded-[20px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-heading text-lg font-semibold text-ink">
                {data.platform} Rating Progression
              </h3>
              {platformKey === 'leetcode' && (
                <span className="font-mono text-[11px] px-2 py-0.5 bg-coral/15 text-coral rounded-sm">
                  Top {data.topPercent}%
                </span>
              )}
              {platformKey === 'codeforces' && (
                <span className="font-mono text-[10px] px-2 py-0.5 border border-hairline text-muted rounded-sm">
                  {data.source === 'live'
                    ? 'Live API'
                    : data.source === 'cached'
                      ? 'Cached 24h'
                      : 'Static Fallback'}
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] text-muted mt-1">
              {platformKey === 'codeforces' && data.source === 'live'
                ? 'Live Codeforces contest history'
                : 'APPROXIMATE, replace me · Peak marked in coral'}
            </p>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Chart time range">
            {['3M', '6M', '1Y', 'All'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`font-mono text-xs px-2.5 py-1 rounded-sm border transition-colors ${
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

        <div className="w-full h-72" aria-label={`${data.platform} rating chart`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 14, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-${platformKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2F2F2" stopOpacity={0.14} />
                  <stop offset="100%" stopColor="#F2F2F2" stopOpacity={0} />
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
                CODECHEF_DATA.starBands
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
                isAnimationActive={!reduced}
                activeDot={{ r: 5, fill: '#E8423F', stroke: '#0A0A0A', strokeWidth: 2 }}
              />
              {maxPoint && (
                <ReferenceDot
                  x={maxPoint.date}
                  y={maxPoint.rating}
                  r={5}
                  fill="#E8423F"
                  stroke="#0A0A0A"
                  strokeWidth={2}
                  label={{
                    value: `Max ${maxPoint.rating}`,
                    position: 'top',
                    fill: '#E8423F',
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
        <div className="glass-card rounded-[20px] p-5 sm:p-6">
          <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted mb-4">
            Problems Solved Breakdown
          </h4>

          {platformKey === 'leetcode' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Easy', value: LEETCODE_DATA.solved.easy },
                        { name: 'Medium', value: LEETCODE_DATA.solved.medium },
                        { name: 'Hard', value: LEETCODE_DATA.solved.hard },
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
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Easy</span>
                  <span className="font-mono text-ink">249 / 978</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Medium</span>
                  <span className="font-mono text-ink">468 / 2,155</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-coral">Hard</span>
                  <span className="font-mono text-ink">51 / 996</span>
                </div>
                <div className="pt-2 border-t border-hairline flex justify-between">
                  <span className="text-ink font-medium">Total Solved</span>
                  <span className="font-mono text-ink font-semibold">768 / 4,129</span>
                </div>
                <div className="font-mono text-[11px] text-muted">
                  {LEETCODE_DATA.attempting} attempting
                </div>
              </div>
            </div>
          )}

          {platformKey === 'codechef' && (
            <div className="space-y-4">
              <div className="bg-canvas border border-hairline rounded-sm p-5">
                <div className="font-heading text-4xl font-bold text-ink">
                  {CODECHEF_DATA.totalSolved}
                </div>
                <div className="text-xs text-muted mt-1">
                  Total problems solved on CodeChef ({CODECHEF_DATA.division} · {CODECHEF_DATA.league})
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-canvas border border-hairline rounded-sm p-3">
                  <div className="text-muted">Global Rank</div>
                  <div className="font-mono text-ink mt-1">#{CODECHEF_DATA.globalRank.toLocaleString('en-US')}</div>
                </div>
                <div className="bg-canvas border border-hairline rounded-sm p-3">
                  <div className="text-muted">Country Rank</div>
                  <div className="font-mono text-ink mt-1">#{CODECHEF_DATA.countryRank.toLocaleString('en-US')}</div>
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
                  Difficulty buckets populate automatically when live Codeforces <code className="text-ink">user.status</code> loads. Current fallback rank: <span className="text-ink">{cfData.rank} ({cfData.rating})</span>.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="glass-card rounded-[20px] p-5 sm:p-6">
          <TopicBars
            topics={data.topTopics}
            note={
              platformKey === 'codeforces' && data.source === 'live'
                ? 'Live Codeforces Tags'
                : 'SAMPLE DATA, replace me'
            }
          />
        </div>
      </div>

      {/* 4. SUBMISSION HEATMAP */}
      <div className="glass-card rounded-[20px] p-5 sm:p-6">
        <SubmissionHeatmap
          cells={data.heatmap}
          titleNote={
            platformKey === 'leetcode'
              ? '1,706 submissions in past year · 313 active days · Max streak 98 (SAMPLE)'
              : platformKey === 'codeforces' && data.source === 'live'
                ? 'Live Codeforces submission cadence (past 12 months)'
                : 'Past 12 months submission activity (SAMPLE DATA, replace me)'
          }
        />
      </div>

      {/* 5. CONTEST HISTORY TABLE */}
      <div className="glass-card rounded-[20px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            Contest History ({data.ratingHistory.length})
          </h4>
          {data.ratingHistory.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllContests((p) => !p)}
              className="font-mono text-xs text-coral hover:underline"
            >
              {showAllContests ? 'Show last 10' : 'Show all'}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-hairline font-mono text-[11px] uppercase text-muted">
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
                    <td className="py-2.5 pr-4 font-mono text-muted">{row.date}</td>
                    <td className="py-2.5 pr-4 font-mono text-muted">#{row.rank}</td>
                    <td className={`py-2.5 pr-4 font-mono ${isNeg ? 'text-coral' : 'text-emerald-400'}`}>
                      {row.delta}
                    </td>
                    <td className="py-2.5 font-mono text-ink">{row.rating}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. HIGHLIGHTS ROW & BADGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.badges.map((badge) => (
          <div key={badge.name} className="glass-card rounded-[18px] p-4">
            <div className="font-heading text-sm font-semibold text-ink">{badge.name}</div>
            <div className="text-xs text-muted mt-1">{badge.detail}</div>
          </div>
        ))}
      </div>

      {platformKey === 'leetcode' && (
        <div className="glass-card rounded-[18px] px-4 py-3 flex flex-wrap gap-x-8 gap-y-2 text-xs font-mono text-muted">
          <span>Global Rank: <strong className="text-ink">63,099 / 894,850</strong></span>
          <span>Contests Attended: <strong className="text-ink">28</strong></span>
          <span>Profile Rank: <strong className="text-ink">79,887</strong></span>
        </div>
      )}

      {/* 7. VIEW FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline text-xs text-muted">
        <span className="font-mono">Last updated: {data.lastUpdated}</span>
        <a
          href={data.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-ink hover:text-coral transition-colors"
        >
          <span>View full profile</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

function SummaryMetricCard({ card, reduced, onSelect }) {
  const tilt = useCardTilt(2);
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
            <h3 className="font-heading text-lg font-semibold text-ink">{card.platform}</h3>
          </div>
          <a
            href={card.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] px-2.5 py-1 border border-hairline hover:border-coral rounded-sm text-muted hover:text-ink transition-colors"
          >
            View Profile
          </a>
        </div>

        <div className="font-mono text-xs text-muted mb-2">@{card.username}</div>
        <div className="font-heading text-3xl font-bold text-ink">
          {card.rating.toLocaleString('en-US')}
        </div>
        <div className="flex items-center justify-between text-xs text-muted mt-2">
          <span>Max: {card.maxRating.toLocaleString('en-US')}</span>
          <span style={{ color: card.accent }}>{card.rank}</span>
        </div>
        <div className="font-mono text-[11px] text-muted mt-1">{card.contests} contests</div>

        {/* Sparkline with true dataMin -> dataMax slope */}
        <div className="h-16 mt-4" aria-hidden="true">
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
                isAnimationActive={!reduced}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(card.key)}
        className="btn-sheen w-full py-2.5 bg-white/[0.02] border border-white/[0.07] hover:border-white/[0.16] hover:shadow-[0_0_24px_-6px_rgba(56,189,248,0.16)] text-ink text-xs font-medium rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
      >
        <span className="relative z-10">View details</span>
      </button>
    </article>
  );
}

export default function CodingPanel() {
  const [activeTab, setActiveTab] = useState('all');
  const [cfData, setCfData] = useState(CODEFORCES_STATIC);
  const [cfLoading, setCfLoading] = useState(true);
  const reduced = useReducedMotion();

  const loadCf = async () => {
    setCfLoading(true);
    const res = await fetchCodeforcesProfile();
    setCfData(res);
    setCfLoading(false);
  };

  useEffect(() => {
    loadCf();
  }, []);

  const totalSolved =
    LEETCODE_DATA.solved.total +
    CODECHEF_DATA.totalSolved +
    (typeof cfData.solvedCount === 'number' ? cfData.solvedCount : 0);

  const totalContests =
    LEETCODE_DATA.contestsAttended + CODECHEF_DATA.contests + (cfData.contests || 0);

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
      username: LEETCODE_DATA.username,
      url: LEETCODE_DATA.url,
      rating: LEETCODE_DATA.contestRating,
      maxRating: LEETCODE_DATA.maxRating,
      rank: `Top ${LEETCODE_DATA.topPercent}%`,
      contests: LEETCODE_DATA.contestsAttended,
      history: LEETCODE_DATA.ratingHistory,
      accent: '#E8423F',
    },
    {
      key: 'codechef',
      platform: 'CodeChef',
      username: CODECHEF_DATA.username,
      url: CODECHEF_DATA.url,
      rating: CODECHEF_DATA.rating,
      maxRating: CODECHEF_DATA.maxRating,
      rank: `${CODECHEF_DATA.stars}★ (${CODECHEF_DATA.division})`,
      contests: CODECHEF_DATA.contests,
      history: CODECHEF_DATA.ratingHistory,
      accent: '#D4D4D4',
    },
    {
      key: 'codeforces',
      platform: 'Codeforces',
      username: cfData.handle,
      url: cfData.url,
      rating: cfData.rating,
      maxRating: cfData.maxRating,
      rank: cfData.rank,
      contests: cfData.contests,
      history: cfData.ratingHistory,
      accent: '#9CA3AF',
    },
  ];

  return (
    <div className="relative">
      {/* Subtle decorative circular background layer behind all Coding Profiles cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-[3%] right-[-2%] sm:right-[2%] h-[70%] min-h-[380px] max-h-[470px] aspect-square z-0"
      >
        {/* Very soft blue ambient halo strictly around the circular background mark */}
        <div
          className="absolute -inset-6 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.065) 0%, rgba(59, 130, 246, 0.025) 46%, transparent 72%)',
          }}
        />

        {/* Faint concentric outline rings (3.5% - 4.5% opacity) */}
        <div className="absolute inset-0 rounded-full border border-sky-400/[0.045]" />
        <div className="absolute inset-[9%] rounded-full border border-white/[0.035]" />

        {/* Circular radial-masked upper-body portrait blended softly into dark canvas */}
        <div
          className="absolute inset-[3%] rounded-full overflow-hidden"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at 52% 40%, #000 26%, rgba(0, 0, 0, 0.58) 52%, transparent 74%)',
            maskImage:
              'radial-gradient(circle at 52% 40%, #000 26%, rgba(0, 0, 0, 0.58) 52%, transparent 74%)',
          }}
        >
          <img
            src={khabibBg}
            alt=""
            loading="lazy"
            draggable={false}
            style={{ filter: 'grayscale(86%) blur(2.5px) contrast(1.1) brightness(0.85)' }}
            className="w-full h-full object-cover object-top scale-[1.06] opacity-[0.075] mix-blend-lighten"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 40%, rgba(2, 3, 8, 0.18) 0%, rgba(2, 3, 8, 0.65) 66%, rgba(2, 3, 8, 0.96) 100%)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 space-y-6">
        {/* A. Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            Total Solved
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5">
            <CountUpNumber value={totalSolved} />
            <span className="text-coral">+</span>
          </div>
          <div className="text-[11px] text-muted mt-1">
            LC 768 + CC 328{cfData.solvedCount ? ` + CF ${cfData.solvedCount}` : ''}
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            Total Contests
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5">
            <CountUpNumber value={totalContests} />
          </div>
          <div className="text-[11px] text-muted mt-1">
            28 LC + 14 CC + {cfData.contests} CF
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            Highest Rating
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5">
            <CountUpNumber value={LEETCODE_DATA.contestRating} />
          </div>
          <div className="text-[11px] text-coral mt-1">
            LeetCode · Top {LEETCODE_DATA.topPercent}%
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-4 sm:p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            Active Days (1Y)
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1.5">
            <CountUpNumber value={LEETCODE_DATA.activeDays} />
          </div>
          <div className="text-[11px] text-muted mt-1">
            LeetCode · {LEETCODE_DATA.maxStreak}d max streak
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
                className={`px-4 py-2 text-xs font-mono rounded-[14px] border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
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

        {activeTab === 'codeforces' && (
          <button
            type="button"
            onClick={loadCf}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-coral transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cfLoading ? 'animate-spin' : ''}`} />
            <span>Refresh CF</span>
          </button>
        )}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
              cfData={cfData}
              cfLoading={cfLoading}
            />
          )}
        </motion.div>
      </AnimatePresence>
      </div>
    </div>
  );
}

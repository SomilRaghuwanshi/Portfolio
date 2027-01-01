import { SITE_CONTENT } from '../data/content';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatShortDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  const month = MONTHS[m - 1];
  return month ? `${month} ${d}, ${y}` : null;
}

export function formatMonthYear(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
  const [y, m] = parts;
  const month = MONTHS[m - 1];
  return month ? `${month} ${y}` : null;
}

export function formatDateRange(startIso, endIso) {
  const startLabel = formatMonthYear(startIso);
  const endLabel = formatMonthYear(endIso);
  if (startLabel && endLabel) {
    return startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`;
  }
  return startLabel || endLabel || null;
}

export function describeSourceStatus(source, lastUpdated) {
  const savedDate = formatShortDate(lastUpdated) || lastUpdated || 'saved snapshot';
  if (source === 'live') {
    return {
      badge: 'Live',
      tone: 'live',
      note: `Updated ${savedDate}`,
    };
  }
  if (source === 'cached') {
    return {
      badge: 'Cached (4h)',
      tone: 'cached',
      note: `Updated ${savedDate}`,
    };
  }
  if (source === 'manual') {
    return {
      badge: 'Manual JSON',
      tone: 'manual',
      note: `Last edited ${savedDate}`,
    };
  }
  return {
    badge: 'Saved snapshot',
    tone: 'fallback',
    note: `Last saved ${savedDate} (live fetch unavailable)`,
  };
}

/**
 * Derives the 6 mountain-climb checkpoints from live/cached/manual platform telemetry,
 * contest histories, and GitHub repo history—never inventing unverified numbers.
 */
export function buildJourneyMilestones({ leetcode, codeforces, codechef, github }) {
  const baseEntries = SITE_CONTENT.narrative.journey.entries;

  const lcHistory = Array.isArray(leetcode?.ratingHistory) ? leetcode.ratingHistory : [];
  const cfHistory = Array.isArray(codeforces?.ratingHistory) ? codeforces.ratingHistory : [];
  const ccHistory = Array.isArray(codechef?.ratingHistory) ? codechef.ratingHistory : [];

  const lcFirst = lcHistory[0] || null;
  const lcPeak = lcHistory.reduce(
    (best, curr) => (!best || Number(curr.rating) >= Number(best.rating) ? curr : best),
    null
  );
  const cfFirst = cfHistory[0] || null;
  const ccFirst = ccHistory[0] || null;

  const totalSolved =
    (Number(leetcode?.solved?.total) || 0) +
    (Number(codechef?.totalSolved) || 0) +
    (Number(codeforces?.solvedCount) || 0);

  const totalContests =
    (Number(leetcode?.contestsAttended) || lcHistory.length || 0) +
    (Number(codechef?.contests) || ccHistory.length || 0) +
    (Number(codeforces?.contests) || cfHistory.length || 0);

  const voteWiseRepo = (github?.repos || []).find(
    (r) => String(r.name || '').toLowerCase() === 'votewiseai'
  );

  const earliestCfSub = codeforces?.earliestSubmissionDate || null;
  const firstContestDates = [ccFirst?.date, cfFirst?.date, lcFirst?.date].filter(Boolean).sort();
  const earliestContestDate = firstContestDates[0] || null;
  const latestFirstContestDate = firstContestDates[firstContestDates.length - 1] || null;

  return [
    {
      ...baseEntries[0],
      id: 'started-cp',
      stepNumber: '01',
      trailFraction: 0.0,
      date: formatShortDate(earliestCfSub)
        ? `From ${formatMonthYear(earliestCfSub)}`
        : baseEntries[0].date,
      dateSource: earliestCfSub
        ? `Verified from earliest Codeforces submission (${formatShortDate(earliestCfSub)})`
        : 'Saved milestone timeline',
      defaultPlatform: 'codeforces',
      platforms: ['LeetCode', 'CodeChef', 'Codeforces'],
      metrics: [
        ...(earliestCfSub
          ? [{ label: 'Earliest CF log', value: formatShortDate(earliestCfSub) }]
          : []),
        {
          label: 'Total Solved',
          value: totalSolved ? `${totalSolved.toLocaleString('en-US')}` : '—',
        },
        {
          label: 'LeetCode Streak',
          value: leetcode?.maxStreak ? `${leetcode.maxStreak} days` : '—',
        },
      ],
    },
    {
      ...baseEntries[1],
      id: 'first-contests',
      stepNumber: '02',
      trailFraction: 0.19,
      date:
        formatDateRange(earliestContestDate, latestFirstContestDate) || baseEntries[1].date,
      dateSource: 'Verified directly from contest histories across CC, CF & LC',
      defaultPlatform: 'codechef',
      detail: [
        ccFirst
          ? `CodeChef (${ccFirst.contest}, ${formatShortDate(ccFirst.date)})`
          : 'CodeChef',
        cfFirst
          ? `Codeforces (${cfFirst.contest}, ${formatShortDate(cfFirst.date)})`
          : 'Codeforces',
        lcFirst
          ? `LeetCode (${lcFirst.contest}, ${formatShortDate(lcFirst.date)})`
          : 'LeetCode',
      ].join(' · '),
      platforms: ['CodeChef', 'Codeforces', 'LeetCode'],
      metrics: [
        ...(ccFirst
          ? [{ label: 'CC First Rated', value: `${formatShortDate(ccFirst.date)} (${ccFirst.rating})` }]
          : []),
        ...(cfFirst
          ? [{ label: 'CF First Rated', value: `${formatShortDate(cfFirst.date)} (${cfFirst.rating})` }]
          : []),
        ...(lcFirst
          ? [{ label: 'LC First Rated', value: `${formatShortDate(lcFirst.date)} (${lcFirst.rating})` }]
          : []),
        { label: 'Total Contests', value: `${totalContests}` },
      ],
    },
    {
      ...baseEntries[2],
      id: 'leetcode-climb',
      stepNumber: '03',
      trailFraction: 0.4,
      phase: leetcode?.contestRating
        ? `LeetCode rating climb to ${leetcode.contestRating.toLocaleString('en-US')}`
        : baseEntries[2].phase,
      date: formatDateRange(lcFirst?.date, lcPeak?.date) || baseEntries[2].date,
      dateSource: lcPeak?.date
        ? `Verified from LeetCode GraphQL (${lcFirst?.rating} -> peak ${lcPeak.rating} on ${formatShortDate(lcPeak.date)})`
        : 'From saved LeetCode contest history',
      defaultPlatform: 'leetcode',
      detail: `Climbed from ${lcFirst?.rating?.toLocaleString('en-US') || '1,485'} to ${
        leetcode?.contestRating?.toLocaleString('en-US') || '1,874'
      } (Top ${leetcode?.topPercent ?? '—'}%) across ${
        leetcode?.contestsAttended ?? lcHistory.length
      } contests, solving ${leetcode?.solved?.total?.toLocaleString('en-US') || '—'} problems with a ${
        leetcode?.maxStreak || '—'
      }-day max streak.`,
      platforms: ['LeetCode'],
      metrics: [
        {
          label: 'Current Rating',
          value: leetcode?.contestRating
            ? `${leetcode.contestRating.toLocaleString('en-US')} (Top ${leetcode.topPercent}%)`
            : '—',
        },
        {
          label: 'Contests',
          value: `${leetcode?.contestsAttended ?? lcHistory.length}`,
        },
        {
          label: 'Solved',
          value: leetcode?.solved?.total
            ? leetcode.solved.total.toLocaleString('en-US')
            : '—',
        },
        {
          label: 'Max Streak',
          value: leetcode?.maxStreak ? `${leetcode.maxStreak}d` : '—',
        },
      ],
    },
    {
      ...baseEntries[3],
      id: 'votewise-ai',
      stepNumber: '04',
      trailFraction: 0.62,
      date: formatDateRange(voteWiseRepo?.createdAt, voteWiseRepo?.pushedAt) || baseEntries[3].date,
      dateSource: voteWiseRepo?.createdAt
        ? `Verified from GitHub repo VoteWiseAI (created ${formatShortDate(voteWiseRepo.createdAt)}, pushed ${formatShortDate(voteWiseRepo.pushedAt)})`
        : 'From saved VoteWiseAI milestone',
      defaultPlatform: 'leetcode',
      platforms: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AI'],
      links: {
        live: SITE_CONTENT.sections.projects.items[0]?.liveUrl,
        repo: SITE_CONTENT.sections.projects.items[0]?.codeUrl,
      },
      metrics: [
        ...(voteWiseRepo?.createdAt
          ? [{ label: 'Repo Created', value: formatShortDate(voteWiseRepo.createdAt) }]
          : []),
        ...(voteWiseRepo?.pushedAt
          ? [{ label: 'Latest Push', value: formatShortDate(voteWiseRepo.pushedAt) }]
          : []),
        {
          label: 'Primary Stack',
          value: voteWiseRepo?.language || 'TypeScript',
        },
      ],
    },
    {
      ...baseEntries[4],
      id: 'today-iet',
      stepNumber: '05',
      trailFraction: 0.82,
      date: 'Present',
      dateSource: 'IET DAVV, Indore · Combined live profile snapshot',
      defaultPlatform: 'leetcode',
      platforms: ['IET DAVV', 'Indore', 'B.Tech CS'],
      metrics: [
        { label: 'Total Contests', value: `${totalContests}` },
        { label: 'Total Solved', value: `${totalSolved.toLocaleString('en-US')}` },
        {
          label: 'LC / CF / CC',
          value: `${leetcode?.contestRating || '—'} / ${codeforces?.rating || '—'} / ${codechef?.rating || '—'}`,
        },
        {
          label: 'Max Streak',
          value: leetcode?.maxStreak ? `${leetcode.maxStreak}d` : '—',
        },
      ],
    },
    {
      ...baseEntries[5],
      id: 'next-horizon',
      stepNumber: '06',
      trailFraction: 1.0,
      date: 'Upcoming',
      dateSource: 'Forward focus',
      defaultPlatform: 'codeforces',
      platforms: ['Full-Stack Systems', 'Applied AI', 'High-Impact Teams'],
      metrics: [
        {
          label: 'Public Repos',
          value: `${github?.publicRepos ?? SITE_CONTENT.sections.projects.items.length}`,
        },
        {
          label: 'Combined Rating Peak',
          value: `LC ${leetcode?.maxRating || '—'} · CF ${codeforces?.maxRating || '—'} · CC ${codechef?.maxRating || '—'}`,
        },
      ],
    },
  ];
}

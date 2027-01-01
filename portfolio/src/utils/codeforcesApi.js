import {
  CF_CACHE_KEY,
  CF_CACHE_TTL_MS,
  CODEFORCES_STATIC,
  USE_LIVE_CODEFORCES,
} from '../data/cpData';

const CF_API = 'https://codeforces.com/api';

function formatUnixDate(sec) {
  return new Date(sec * 1000).toISOString().slice(0, 10);
}

function buildHeatmapFromSubmissions(submissions) {
  const totalDays = 52 * 7;
  const now = new Date();
  const endUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const base = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(endUtc);
    d.setUTCDate(endUtc.getUTCDate() - (totalDays - 1 - i));
    base.push({ date: d.toISOString().slice(0, 10), count: 0, level: 0 });
  }
  const map = new Map(base.map((cell) => [cell.date, cell]));

  submissions.forEach((sub) => {
    const day = formatUnixDate(sub.creationTimeSeconds);
    const entry = map.get(day);
    if (entry) {
      entry.count += 1;
    }
  });

  base.forEach((cell) => {
    cell.level =
      cell.count === 0 ? 0 : cell.count === 1 ? 1 : cell.count <= 3 ? 2 : cell.count <= 5 ? 3 : 4;
  });

  return base;
}

function parseLiveCodeforces(infoData, ratingData, statusData) {
  const user = infoData.result[0];
  const contests = (ratingData.result || []).map((c) => {
    const deltaNum = c.newRating - c.oldRating;
    return {
      contest: c.contestName,
      date: formatUnixDate(c.ratingUpdateTimeSeconds),
      rank: c.rank,
      delta: deltaNum >= 0 ? `+${deltaNum}` : `${deltaNum}`,
      rating: c.newRating,
    };
  });

  // Deduplicate solved problems
  const solvedMap = new Map();
  const tagCounts = new Map();
  let earliestSec = Infinity;

  (statusData.result || []).forEach((sub) => {
    if (sub.creationTimeSeconds && sub.creationTimeSeconds < earliestSec) {
      earliestSec = sub.creationTimeSeconds;
    }
    if (sub.verdict === 'OK' && sub.problem) {
      const key = `${sub.problem.contestId || 'gym'}-${sub.problem.index}`;
      if (!solvedMap.has(key)) {
        solvedMap.set(key, sub.problem);
        (sub.problem.tags || []).forEach((tag) => {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        });
      }
    }
  });

  const bucketDefs = [
    { label: '800', min: 0, max: 899 },
    { label: '900', min: 900, max: 999 },
    { label: '1000', min: 1000, max: 1099 },
    { label: '1100', min: 1100, max: 1199 },
    { label: '1200+', min: 1200, max: 9999 },
  ];

  const difficultyBuckets = bucketDefs.map((b) => {
    let count = 0;
    solvedMap.forEach((prob) => {
      if (prob.rating && prob.rating >= b.min && prob.rating <= b.max) count += 1;
    });
    return { bucket: b.label, count };
  });

  const topTopics = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  return {
    ...CODEFORCES_STATIC,
    source: 'live',
    lastUpdated: new Date().toISOString().slice(0, 10),
    rank: user.rank ? user.rank[0].toUpperCase() + user.rank.slice(1) : CODEFORCES_STATIC.rank,
    maxRank: user.maxRank
      ? user.maxRank[0].toUpperCase() + user.maxRank.slice(1)
      : CODEFORCES_STATIC.maxRank,
    rating: user.rating ?? CODEFORCES_STATIC.rating,
    maxRating: user.maxRating ?? CODEFORCES_STATIC.maxRating,
    contribution: user.contribution ?? 0,
    contests: contests.length || CODEFORCES_STATIC.contests,
    solvedCount: solvedMap.size,
    earliestSubmissionDate: Number.isFinite(earliestSec)
      ? formatUnixDate(earliestSec)
      : CODEFORCES_STATIC.earliestSubmissionDate || null,
    difficultyBuckets,
    topTopics: topTopics.length ? topTopics : CODEFORCES_STATIC.topTopics,
    ratingHistory: contests.length ? contests : CODEFORCES_STATIC.ratingHistory,
    heatmap: buildHeatmapFromSubmissions(statusData.result || []),
    badges: [
      {
        name: `Rank: ${user.rank || CODEFORCES_STATIC.rank}`,
        detail: `Current rating ${user.rating ?? CODEFORCES_STATIC.rating}`,
      },
      {
        name: `Peak Rating: ${user.maxRating ?? CODEFORCES_STATIC.maxRating}`,
        detail: `Max rank: ${user.maxRank || CODEFORCES_STATIC.maxRank}`,
      },
      { name: 'Unique Solved', detail: `${solvedMap.size} accepted problems` },
      { name: 'Contribution', detail: String(user.contribution ?? 0) },
    ],
  };
}

export async function fetchCodeforcesProfile({ forceRefresh = false } = {}) {
  if (!USE_LIVE_CODEFORCES) {
    return { ...CODEFORCES_STATIC, source: 'static' };
  }

  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(CF_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.timestamp < CF_CACHE_TTL_MS && parsed.data) {
          return { ...parsed.data, source: 'cached' };
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }

  try {
    const handle = CODEFORCES_STATIC.handle;
    const fetchInit = forceRefresh ? { cache: 'no-store' } : undefined;
    const [infoRes, ratingRes, statusRes] = await Promise.all([
      fetch(`${CF_API}/user.info?handles=${encodeURIComponent(handle)}`, fetchInit),
      fetch(`${CF_API}/user.rating?handle=${encodeURIComponent(handle)}`, fetchInit),
      fetch(`${CF_API}/user.status?handle=${encodeURIComponent(handle)}&from=1&count=2000`, fetchInit),
    ]);

    if (!infoRes.ok || !ratingRes.ok || !statusRes.ok) {
      throw new Error('Codeforces API HTTP error');
    }

    const [infoData, ratingData, statusData] = await Promise.all([
      infoRes.json(),
      ratingRes.json(),
      statusRes.json(),
    ]);

    if (infoData.status !== 'OK' || ratingData.status !== 'OK' || statusData.status !== 'OK') {
      throw new Error('Codeforces API returned non-OK status');
    }

    const parsed = parseLiveCodeforces(infoData, ratingData, statusData);

    try {
      localStorage.setItem(
        CF_CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data: parsed })
      );
    } catch {
      // Ignore storage quota errors
    }

    return parsed;
  } catch {
    return { ...CODEFORCES_STATIC, source: 'fallback' };
  }
}

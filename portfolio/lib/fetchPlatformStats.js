/**
 * Shared platform stats fetchers & parsers used by:
 *  - scripts/updateStats.js (GitHub Actions scheduled sync & local CLI)
 *  - api/cp-proxy.js (Vercel serverless live proxy)
 */

export const PLATFORM_HANDLES = {
  leetcode: 'Somil_Raghu7719',
  codechef: 'somilraghu1',
  codeforces: 'SomilR',
  github: 'SomilRaghuwanshi',
};

const DEFAULT_TIMEOUT_MS = 12000;

function toIsoDate(msOrSec, isSeconds = false) {
  const ms = isSeconds ? msOrSec * 1000 : msOrSec;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Builds a 52-week (364-day) heatmap ending on referenceDate (default: today UTC).
 */
export function buildHeatmapFromDayCounts(dayCountMap, referenceDate = new Date()) {
  const totalDays = 52 * 7;
  const endUtc = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate())
  );
  const cells = [];

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(endUtc);
    d.setUTCDate(endUtc.getUTCDate() - (totalDays - 1 - i));
    const date = d.toISOString().slice(0, 10);
    const count = Number(dayCountMap.get(date) || 0);
    const level =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
    cells.push({ date, count, level });
  }

  return cells;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    signal: options.signal || AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json();
}

export function parseLeetCodeResponse(data, username = PLATFORM_HANDLES.leetcode, now = new Date()) {
  const user = data?.matchedUser;
  if (!user) {
    throw new Error(`LeetCode user "${username}" not found`);
  }

  const acList = user.submitStatsGlobal?.acSubmissionNum || [];
  const allList = data?.allQuestionsCount || [];
  const getCount = (list, diff) =>
    Number(list.find((item) => item.difficulty === diff)?.count || 0);

  const solved = {
    easy: getCount(acList, 'Easy'),
    medium: getCount(acList, 'Medium'),
    hard: getCount(acList, 'Hard'),
    total: getCount(acList, 'All'),
  };

  const totals = {
    easy: getCount(allList, 'Easy') || 978,
    medium: getCount(allList, 'Medium') || 2155,
    hard: getCount(allList, 'Hard') || 996,
    all: getCount(allList, 'All') || 4129,
  };

  const attendedContests = (data?.userContestRankingHistory || []).filter((c) => c.attended);
  let prevRating = 1500;
  const ratingHistory = attendedContests.map((c) => {
    const rounded = Math.round(Number(c.rating || 0));
    const deltaNum = rounded - prevRating;
    prevRating = rounded;
    return {
      contest: c.contest?.title || 'LeetCode Contest',
      date: c.contest?.startTime ? toIsoDate(c.contest.startTime, true) : '',
      rank: Number(c.ranking || 0),
      delta: deltaNum >= 0 ? `+${deltaNum}` : `${deltaNum}`,
      rating: rounded,
    };
  });

  const ranking = data?.userContestRanking;
  const contestRating = ranking?.rating
    ? Math.round(Number(ranking.rating))
    : ratingHistory.length
      ? ratingHistory[ratingHistory.length - 1].rating
      : 0;
  const maxRating = ratingHistory.reduce(
    (best, item) => Math.max(best, item.rating),
    contestRating
  );

  // Merge tag counts across fundamental / intermediate / advanced
  const tagMap = new Map();
  const tagGroups = user.tagProblemCounts || {};
  for (const groupName of ['fundamental', 'intermediate', 'advanced']) {
    for (const tag of tagGroups[groupName] || []) {
      if (!tag?.tagName) continue;
      tagMap.set(tag.tagName, Math.max(tagMap.get(tag.tagName) || 0, Number(tag.problemsSolved || 0)));
    }
  }
  const topTopics = Array.from(tagMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // Parse submissionCalendar JSON string
  const dayCounts = new Map();
  let submissionsPastYear = 0;
  try {
    const rawCal = JSON.parse(user.userCalendar?.submissionCalendar || '{}');
    const oneYearAgo = now.getTime() - 365 * 24 * 60 * 60 * 1000;
    for (const [tsStr, cnt] of Object.entries(rawCal)) {
      const tsMs = Number(tsStr) * 1000;
      const count = Number(cnt || 0);
      const day = new Date(tsMs).toISOString().slice(0, 10);
      dayCounts.set(day, (dayCounts.get(day) || 0) + count);
      if (tsMs >= oneYearAgo) {
        submissionsPastYear += count;
      }
    }
  } catch {
    // Keep empty calendar if malformed
  }

  const heatmap = buildHeatmapFromDayCounts(dayCounts, now);
  const activeDaysFromHeatmap = heatmap.filter((c) => c.count > 0).length;

  const rawBadges = user.badges || [];
  const badges = rawBadges.slice(0, 4).map((b) => ({
    name: b.displayName || 'LeetCode Badge',
    detail: b.creationDate ? `Earned ${b.creationDate}` : 'LeetCode milestone',
  }));

  return {
    platform: 'LeetCode',
    username,
    displayName: user.profile?.realName || username,
    url: `https://leetcode.com/u/${username}`,
    source: 'live',
    lastUpdated: now.toISOString().slice(0, 10),
    contestRating,
    maxRating,
    topPercent: ranking?.topPercentage != null ? Number(Number(ranking.topPercentage).toFixed(2)) : 0,
    globalRank: Number(ranking?.globalRanking || 0),
    globalTotal: Number(ranking?.totalParticipants || 0),
    contestsAttended: Number(ranking?.attendedContestsCount ?? ratingHistory.length),
    profileRank: Number(user.profile?.ranking || 0),
    solved,
    totals,
    badgesCount: rawBadges.length,
    badges,
    submissionsPastYear,
    activeDays: Number(user.userCalendar?.totalActiveDays || activeDaysFromHeatmap),
    maxStreak: Number(user.userCalendar?.streak || 0),
    ratingHistory,
    topTopics,
    heatmap,
  };
}

export async function fetchLeetCodeStats(username = PLATFORM_HANDLES.leetcode) {
  const query = `
    query getPortfolioLeetCode($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        profile {
          ranking
          realName
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        badges {
          id
          displayName
          creationDate
        }
        userCalendar {
          streak
          totalActiveDays
          submissionCalendar
        }
        tagProblemCounts {
          advanced {
            tagName
            problemsSolved
          }
          intermediate {
            tagName
            problemsSolved
          }
          fundamental {
            tagName
            problemsSolved
          }
        }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        totalParticipants
        topPercentage
      }
      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        contest {
          title
          startTime
        }
      }
    }
  `;

  const payload = await fetchJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStatsSync/1.0)',
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  if (payload?.errors?.length) {
    throw new Error(payload.errors[0].message || 'LeetCode GraphQL error');
  }

  return parseLeetCodeResponse(payload?.data, username);
}

export function parseCodeforcesResponse(
  infoData,
  ratingData,
  statusData,
  handle = PLATFORM_HANDLES.codeforces,
  now = new Date()
) {
  if (infoData?.status !== 'OK' || !infoData?.result?.length) {
    throw new Error('Invalid Codeforces user.info payload');
  }

  const user = infoData.result[0];
  const contests = (ratingData?.result || []).map((c) => {
    const deltaNum = Number(c.newRating) - Number(c.oldRating);
    return {
      contest: c.contestName,
      date: toIsoDate(c.ratingUpdateTimeSeconds, true),
      rank: Number(c.rank),
      delta: deltaNum >= 0 ? `+${deltaNum}` : `${deltaNum}`,
      rating: Number(c.newRating),
    };
  });

  const solvedMap = new Map();
  const tagCounts = new Map();
  const dayCounts = new Map();
  let earliestSec = Infinity;

  for (const sub of statusData?.result || []) {
    if (sub.creationTimeSeconds) {
      if (sub.creationTimeSeconds < earliestSec) {
        earliestSec = sub.creationTimeSeconds;
      }
      const day = toIsoDate(sub.creationTimeSeconds, true);
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }
    if (sub.verdict === 'OK' && sub.problem) {
      const key = `${sub.problem.contestId || 'gym'}-${sub.problem.index}`;
      if (!solvedMap.has(key)) {
        solvedMap.set(key, sub.problem);
        for (const tag of sub.problem.tags || []) {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        }
      }
    }
  }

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

  const formatRank = (r, fallback) => (r ? r[0].toUpperCase() + r.slice(1) : fallback);
  const rank = formatRank(user.rank, 'Unrated');
  const maxRank = formatRank(user.maxRank, rank);
  const rating = Number(user.rating ?? 0);
  const maxRating = Number(user.maxRating ?? rating);

  return {
    platform: 'Codeforces',
    handle: user.handle || handle,
    url: `https://codeforces.com/profile/${user.handle || handle}`,
    source: 'live',
    lastUpdated: now.toISOString().slice(0, 10),
    rank,
    maxRank,
    rating,
    maxRating,
    contribution: Number(user.contribution ?? 0),
    contests: contests.length,
    solvedCount: solvedMap.size,
    earliestSubmissionDate: Number.isFinite(earliestSec) ? toIsoDate(earliestSec, true) : null,
    difficultyBuckets,
    rankBands: [
      { label: 'Newbie', y1: 0, y2: 1199 },
      { label: 'Pupil', y1: 1200, y2: 1399 },
      { label: 'Specialist', y1: 1400, y2: 1599 },
      { label: 'Expert', y1: 1600, y2: 1899 },
      { label: 'CM', y1: 1900, y2: 2099 },
    ],
    topTopics,
    ratingHistory: contests,
    heatmap: buildHeatmapFromDayCounts(dayCounts, now),
    badges: [
      { name: `Rank: ${rank}`, detail: `Current rating ${rating.toLocaleString('en-US')}` },
      { name: `Peak Rating: ${maxRating.toLocaleString('en-US')}`, detail: `Max rank: ${maxRank}` },
      { name: 'Unique Solved', detail: `${solvedMap.size} accepted problems` },
      { name: 'Contribution', detail: String(user.contribution ?? 0) },
    ],
  };
}

export async function fetchCodeforcesStats(handle = PLATFORM_HANDLES.codeforces) {
  const base = 'https://codeforces.com/api';
  const [infoData, ratingData, statusData] = await Promise.all([
    fetchJson(`${base}/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`${base}/user.rating?handle=${encodeURIComponent(handle)}`),
    fetchJson(`${base}/user.status?handle=${encodeURIComponent(handle)}&from=1&count=2000`),
  ]);

  if (ratingData.status !== 'OK' || statusData.status !== 'OK') {
    throw new Error('Codeforces API returned non-OK status');
  }

  return parseCodeforcesResponse(infoData, ratingData, statusData, handle);
}

function getCodeChefStars(rating) {
  if (rating >= 2500) return 7;
  if (rating >= 2200) return 6;
  if (rating >= 2000) return 5;
  if (rating >= 1800) return 4;
  if (rating >= 1600) return 3;
  if (rating >= 1400) return 2;
  return 1;
}

function getCodeChefDivision(rating) {
  if (rating >= 2000) return 'Div 1';
  if (rating >= 1600) return 'Div 2';
  if (rating >= 1400) return 'Div 3';
  return 'Div 4';
}

export function parseCodeChefHtml(html, username = PLATFORM_HANDLES.codechef, now = new Date()) {
  if (!html || typeof html !== 'string') {
    throw new Error('Empty CodeChef HTML response');
  }

  const ratingMatch = html.match(/class="rating-number"[^>]*>\s*(\d+)/i);
  const highestMatch = html.match(/Highest Rating\s*(\d+)/i);
  const globalRankMatch = html.match(/href="\/ratings\/all"[^>]*>\s*<strong>\s*(\d[\d,]*)\s*<\/strong>/i);
  const countryRankMatch = html.match(/href="\/ratings\/all\?[^"]*filterBy=Country[^"]*"[^>]*>\s*<strong>\s*(\d[\d,]*)\s*<\/strong>/i);
  const solvedMatch = html.match(/Total Problems Solved:\s*(\d+)/i);
  const allRatingMatch = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\])\s*;/);

  let ratingHistory = [];
  if (allRatingMatch) {
    try {
      const parsed = JSON.parse(allRatingMatch[1]);
      let prev = 0;
      ratingHistory = parsed.map((item, idx) => {
        const currentRating = Number(item.rating || 0);
        const deltaNum = idx === 0 ? currentRating : currentRating - prev;
        prev = currentRating;
        const yyyy = item.getyear;
        const mm = String(item.getmonth || '').padStart(2, '0');
        const dd = String(item.getday || '').padStart(2, '0');
        const date = yyyy && mm && dd ? `${yyyy}-${mm}-${dd}` : String(item.end_date || '').slice(0, 10);
        return {
          contest: item.name || item.code || 'CodeChef Contest',
          date,
          rank: Number(item.rank || 0),
          delta: deltaNum >= 0 ? `+${deltaNum}` : `${deltaNum}`,
          rating: currentRating,
        };
      });
    } catch {
      ratingHistory = [];
    }
  }

  const rating = ratingMatch
    ? Number(ratingMatch[1])
    : ratingHistory.length
      ? ratingHistory[ratingHistory.length - 1].rating
      : 0;

  if (!rating && !ratingHistory.length) {
    throw new Error('Could not parse CodeChef rating from profile HTML');
  }

  const maxRating = highestMatch
    ? Number(highestMatch[1])
    : ratingHistory.reduce((best, r) => Math.max(best, r.rating), rating);

  const stars = getCodeChefStars(rating);
  const division = getCodeChefDivision(rating);
  const globalRank = globalRankMatch ? Number(globalRankMatch[1].replace(/,/g, '')) : null;
  const countryRank = countryRankMatch ? Number(countryRankMatch[1].replace(/,/g, '')) : null;
  const totalSolved = solvedMatch ? Number(solvedMatch[1]) : null;

  // Optional heatmap JSON embedded as userDailySubmissionsStats
  let heatmap = null;
  const heatmapMatch = html.match(/userDailySubmissionsStats\s*=\s*(\[[\s\S]*?\])\s*;/);
  if (heatmapMatch) {
    try {
      const entries = JSON.parse(heatmapMatch[1]);
      const dayCounts = new Map();
      for (const entry of entries) {
        if (entry?.date) {
          dayCounts.set(entry.date, Number(entry.value || entry.count || 0));
        }
      }
      heatmap = buildHeatmapFromDayCounts(dayCounts, now);
    } catch {
      heatmap = null;
    }
  }

  const latestContest = ratingHistory.length ? ratingHistory[ratingHistory.length - 1] : null;

  return {
    platform: 'CodeChef',
    username,
    url: `https://www.codechef.com/users/${username}`,
    source: 'live',
    lastUpdated: now.toISOString().slice(0, 10),
    rating,
    division,
    maxRating,
    stars,
    league: stars >= 4 ? 'Gold' : stars >= 3 ? 'Silver' : 'Bronze',
    ...(globalRank !== null ? { globalRank } : {}),
    ...(countryRank !== null ? { countryRank } : {}),
    contests: ratingHistory.length || undefined,
    ...(totalSolved !== null ? { totalSolved } : {}),
    ...(latestContest
      ? {
          latestContest: {
            name: latestContest.contest,
            rank: latestContest.rank,
            change: latestContest.delta,
            date: latestContest.date,
          },
        }
      : {}),
    ...(ratingHistory.length ? { ratingHistory } : {}),
    ...(heatmap ? { heatmap } : {}),
  };
}

export async function fetchCodeChefStats(username = PLATFORM_HANDLES.codechef) {
  const res = await fetch(`https://www.codechef.com/users/${encodeURIComponent(username)}`, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from CodeChef`);
  }

  const html = await res.text();
  return parseCodeChefHtml(html, username);
}

export function parseGitHubResponse(user, repos, username = PLATFORM_HANDLES.github, now = new Date()) {
  if (!user || !user.login) {
    throw new Error('Invalid GitHub user payload');
  }

  const ownRepos = (Array.isArray(repos) ? repos : []).filter((r) => !r.fork);
  const totalStars = ownRepos.reduce((sum, r) => sum + Number(r.stargazers_count || 0), 0);

  const langCounts = new Map();
  for (const r of ownRepos) {
    if (r.language) {
      langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
    }
  }
  const topLanguages = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const mappedRepos = ownRepos.slice(0, 12).map((r) => ({
    name: r.name,
    description: r.description || '',
    htmlUrl: r.html_url,
    homepage: r.homepage || '',
    stars: Number(r.stargazers_count || 0),
    forks: Number(r.forks_count || 0),
    language: r.language || '',
    topics: Array.isArray(r.topics) ? r.topics : [],
    createdAt: r.created_at ? r.created_at.slice(0, 10) : '',
    pushedAt: r.pushed_at ? r.pushed_at.slice(0, 10) : '',
    updatedAt: r.updated_at ? r.updated_at.slice(0, 10) : '',
  }));

  return {
    platform: 'GitHub',
    username: user.login || username,
    url: user.html_url || `https://github.com/${username}`,
    avatarUrl: user.avatar_url || `https://github.com/${username}.png`,
    source: 'live',
    lastUpdated: now.toISOString().slice(0, 10),
    publicRepos: Number(user.public_repos ?? ownRepos.length),
    followers: Number(user.followers ?? 0),
    following: Number(user.following ?? 0),
    totalStars,
    topLanguages,
    repos: mappedRepos,
  };
}

export async function fetchGitHubStats(username = PLATFORM_HANDLES.github, token = process.env.GITHUB_TOKEN) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PortfolioStatsSync/1.0',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const [user, repos] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, {
      headers,
    }),
  ]);

  return parseGitHubResponse(user, repos, username);
}

/**
 * Merges newly fetched platform data into an existing snapshot without losing
 * curated/fallback fields when a partial scraper (like CodeChef) omits some details.
 */
export function mergePlatformSnapshot(previous = {}, next = {}) {
  const merged = { ...previous, ...next };
  if (Array.isArray(next.ratingHistory) && next.ratingHistory.length === 0 && Array.isArray(previous.ratingHistory)) {
    merged.ratingHistory = previous.ratingHistory;
  }
  if (Array.isArray(next.topTopics) && next.topTopics.length === 0 && Array.isArray(previous.topTopics)) {
    merged.topTopics = previous.topTopics;
  }
  if (Array.isArray(next.badges) && next.badges.length === 0 && Array.isArray(previous.badges)) {
    merged.badges = previous.badges;
  }
  if (!next.heatmap && previous.heatmap) {
    merged.heatmap = previous.heatmap;
  }
  return merged;
}

import {
  CODECHEF_MANUAL,
  GITHUB_STATIC,
  LIVE_SNAPSHOT,
  LIVE_STATS_CACHE_KEY,
  LIVE_STATS_CACHE_TTL_MS,
} from '../data/cpData';
import { fetchCodeforcesProfile } from './codeforcesApi';

function mergePlatform(base = {}, incoming = {}, fallbackSource = 'snapshot') {
  if (!incoming || typeof incoming !== 'object') {
    return { ...base, source: base.source || fallbackSource };
  }
  const merged = { ...base, ...incoming };
  if (Array.isArray(incoming.ratingHistory) && !incoming.ratingHistory.length && Array.isArray(base.ratingHistory)) {
    merged.ratingHistory = base.ratingHistory;
  }
  if (Array.isArray(incoming.topTopics) && !incoming.topTopics.length && Array.isArray(base.topTopics)) {
    merged.topTopics = base.topTopics;
  }
  if (Array.isArray(incoming.badges) && !incoming.badges.length && Array.isArray(base.badges)) {
    merged.badges = base.badges;
  }
  if (!incoming.heatmap && base.heatmap) {
    merged.heatmap = base.heatmap;
  }
  return merged;
}

async function fetchGitHubBrowserProfile(
  username = GITHUB_STATIC.username,
  { forceRefresh = false } = {}
) {
  try {
    const fetchOpts = {
      signal: AbortSignal.timeout(8000),
      ...(forceRefresh ? { cache: 'no-store' } : {}),
    };
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, fetchOpts),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
        fetchOpts
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) return null;
    const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);
    const ownRepos = (Array.isArray(repos) ? repos : []).filter((r) => !r.fork);
    const totalStars = ownRepos.reduce((sum, r) => sum + Number(r.stargazers_count || 0), 0);

    const langCounts = new Map();
    ownRepos.forEach((r) => {
      if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
    });

    return {
      ...GITHUB_STATIC,
      avatarUrl: user.avatar_url || GITHUB_STATIC.avatarUrl || `https://github.com/${username}.png`,
      source: 'live',
      lastUpdated: new Date().toISOString().slice(0, 10),
      publicRepos: Number(user.public_repos ?? ownRepos.length),
      followers: Number(user.followers ?? 0),
      following: Number(user.following ?? 0),
      totalStars,
      topLanguages: Array.from(langCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count })),
      repos: ownRepos.slice(0, 12).map((r) => ({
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
      })),
    };
  } catch {
    return null;
  }
}

export function getCachedLiveStats() {
  try {
    const raw = localStorage.getItem(LIVE_STATS_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      const isFresh = cached && Date.now() - cached.timestamp < LIVE_STATS_CACHE_TTL_MS;
      const matchesSnapshot = cached?.snapshotSyncedAt === LIVE_SNAPSHOT.syncedAt;
      if (isFresh && matchesSnapshot && cached.data) {
        return {
          ...cached.data,
          codechef: { ...CODECHEF_MANUAL, source: 'manual' },
          source: 'cached',
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export async function fetchAllLiveStats({ forceRefresh = false, skipLocalCache = false } = {}) {
  if (!forceRefresh && !skipLocalCache) {
    const cached = getCachedLiveStats();
    if (cached) return cached;
  }

  let proxyPlatforms = null;
  let proxySyncedAt = null;
  let proxyErrors = {};

  // 1. Try serverless proxy (/api/cp-proxy?platform=all) on Vercel & local Vite dev
  try {
    const proxyUrl = forceRefresh
      ? `/api/cp-proxy?platform=all&refresh=1&t=${Date.now()}`
      : '/api/cp-proxy?platform=all';
    const res = await fetch(proxyUrl, {
      signal: AbortSignal.timeout(12000),
      cache: forceRefresh ? 'no-store' : 'default',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const payload = await res.json();
      if (payload?.platforms) {
        proxyPlatforms = payload.platforms;
        proxySyncedAt = payload.syncedAt || new Date().toISOString();
      }
      if (payload?.errors) {
        proxyErrors = payload.errors;
      }
    }
  } catch {
    // Fallback to CORS-friendly browser APIs below
  }

  // 2. Fall back directly to CORS-enabled official/REST APIs for Codeforces & GitHub when proxy misses them.
  const [cfFallback, ghFallback] = await Promise.all([
    proxyPlatforms?.codeforces
      ? Promise.resolve(null)
      : fetchCodeforcesProfile({ forceRefresh }),
    proxyPlatforms?.github
      ? Promise.resolve(null)
      : fetchGitHubBrowserProfile(GITHUB_STATIC.username, { forceRefresh }),
  ]);

  const codeforcesRaw =
    proxyPlatforms?.codeforces || (cfFallback?.source === 'live' || cfFallback?.source === 'cached' ? cfFallback : null);
  const codeforces = mergePlatform(LIVE_SNAPSHOT.codeforces, codeforcesRaw, 'snapshot');
  if (!codeforcesRaw) {
    codeforces.source = 'snapshot';
    codeforces.fetchError = proxyErrors.codeforces || 'Using last saved snapshot';
  }

  const githubRaw = proxyPlatforms?.github || ghFallback;
  const github = mergePlatform(LIVE_SNAPSHOT.github, githubRaw, 'snapshot');
  if (!githubRaw) {
    github.source = 'snapshot';
    github.fetchError = proxyErrors.github || 'Using last saved snapshot';
  }

  const leetcode = mergePlatform(LIVE_SNAPSHOT.leetcode, proxyPlatforms?.leetcode, 'snapshot');
  if (!proxyPlatforms?.leetcode) {
    leetcode.source = 'snapshot';
    leetcode.fetchError = proxyErrors.leetcode || 'Using last saved snapshot';
  }

  const codechef = { ...CODECHEF_MANUAL, source: 'manual' };

  const hasFullLive = Boolean(proxyPlatforms?.leetcode && codeforces.source === 'live' && github.source === 'live');
  const hasPartialLive = Boolean(
    proxyPlatforms?.leetcode || codeforces.source === 'live' || github.source === 'live'
  );

  const merged = {
    syncedAt: hasPartialLive
      ? proxySyncedAt || new Date().toISOString()
      : LIVE_SNAPSHOT.syncedAt,
    source: hasFullLive ? 'live' : hasPartialLive ? 'partial-live' : 'snapshot',
    leetcode,
    codechef,
    codeforces,
    github,
  };

  if (hasPartialLive) {
    try {
      localStorage.setItem(
        LIVE_STATS_CACHE_KEY,
        JSON.stringify({
          timestamp: Date.now(),
          snapshotSyncedAt: LIVE_SNAPSHOT.syncedAt,
          data: merged,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  return merged;
}

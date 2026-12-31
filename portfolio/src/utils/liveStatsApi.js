import {
  GITHUB_STATIC,
  LIVE_SNAPSHOT,
  LIVE_STATS_CACHE_KEY,
  LIVE_STATS_CACHE_TTL_MS,
} from '../data/cpData';
import { fetchCodeforcesProfile } from './codeforcesApi';

function mergePlatform(base = {}, incoming = {}) {
  if (!incoming || typeof incoming !== 'object') return base;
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
        return { ...cached.data, source: 'cached' };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export async function fetchAllLiveStats({ forceRefresh = false, skipLocalCache = true } = {}) {
  if (!forceRefresh && !skipLocalCache) {
    const cached = getCachedLiveStats();
    if (cached) return cached;
  }

  let proxyPlatforms = null;
  let proxySyncedAt = null;

  // 1. Try serverless proxy (/api/cp-proxy?platform=all) on Vercel & local Vite dev
  try {
    const proxyUrl = forceRefresh
      ? `/api/cp-proxy?platform=all&refresh=1&t=${Date.now()}`
      : '/api/cp-proxy?platform=all';
    const res = await fetch(proxyUrl, {
      signal: AbortSignal.timeout(12000),
      cache: forceRefresh ? 'no-store' : 'no-cache',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const payload = await res.json();
      if (payload?.ok && payload.platforms) {
        proxyPlatforms = payload.platforms;
        proxySyncedAt = payload.syncedAt || new Date().toISOString();
      }
    }
  } catch {
    // Fallback to CORS-friendly browser APIs below
  }

  // 2. If proxy didn't return live GitHub or Codeforces (e.g. GitHub IP rate limit on Vercel or local dev),
  //    fall back directly to CORS-enabled browser APIs for those missing platforms.
  const [cfFallback, ghFallback] = await Promise.all([
    proxyPlatforms?.codeforces
      ? Promise.resolve(null)
      : fetchCodeforcesProfile({ forceRefresh }),
    proxyPlatforms?.github
      ? Promise.resolve(null)
      : fetchGitHubBrowserProfile(GITHUB_STATIC.username, { forceRefresh }),
  ]);

  const codeforces = mergePlatform(
    LIVE_SNAPSHOT.codeforces,
    proxyPlatforms?.codeforces || cfFallback
  );
  const github = mergePlatform(
    LIVE_SNAPSHOT.github,
    proxyPlatforms?.github || ghFallback
  );
  const leetcode = mergePlatform(LIVE_SNAPSHOT.leetcode, proxyPlatforms?.leetcode);
  const codechef = mergePlatform(LIVE_SNAPSHOT.codechef, proxyPlatforms?.codechef);

  const hasFullProxy = Boolean(proxyPlatforms?.leetcode && proxyPlatforms?.github);
  const hasPartialLive = Boolean(
    proxyPlatforms || cfFallback?.source === 'live' || ghFallback?.source === 'live'
  );

  const merged = {
    syncedAt: proxySyncedAt || LIVE_SNAPSHOT.syncedAt || new Date().toISOString(),
    source: hasFullProxy ? 'live' : hasPartialLive ? 'partial-live' : 'snapshot',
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

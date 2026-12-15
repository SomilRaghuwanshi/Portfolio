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

async function fetchGitHubBrowserProfile(username = GITHUB_STATIC.username) {
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, {
        signal: AbortSignal.timeout(8000),
      }),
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

export async function fetchAllLiveStats({ forceRefresh = false } = {}) {
  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(LIVE_STATS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && Date.now() - cached.timestamp < LIVE_STATS_CACHE_TTL_MS && cached.data) {
          return { ...cached.data, source: 'cached' };
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }

  // 1. Try serverless proxy (/api/cp-proxy?platform=all) when hosted on Vercel
  try {
    const res = await fetch('/api/cp-proxy?platform=all', {
      signal: AbortSignal.timeout(10000),
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const payload = await res.json();
      if (payload?.ok && payload.platforms) {
        const merged = {
          syncedAt: payload.syncedAt || new Date().toISOString(),
          source: 'live',
          leetcode: mergePlatform(LIVE_SNAPSHOT.leetcode, payload.platforms.leetcode),
          codechef: mergePlatform(LIVE_SNAPSHOT.codechef, payload.platforms.codechef),
          codeforces: mergePlatform(LIVE_SNAPSHOT.codeforces, payload.platforms.codeforces),
          github: mergePlatform(LIVE_SNAPSHOT.github, payload.platforms.github),
        };

        try {
          localStorage.setItem(
            LIVE_STATS_CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), data: merged })
          );
        } catch {
          // Ignore storage quota errors
        }

        return merged;
      }
    }
  } catch {
    // Fallback to CORS-friendly browser APIs below
  }

  // 2. Fallback: direct browser fetches for Codeforces & GitHub on top of auto-synced snapshot
  const [cfResult, ghResult] = await Promise.all([
    fetchCodeforcesProfile(),
    fetchGitHubBrowserProfile(),
  ]);

  const merged = {
    syncedAt: LIVE_SNAPSHOT.syncedAt || new Date().toISOString(),
    source: cfResult?.source === 'live' || ghResult?.source === 'live' ? 'partial-live' : 'snapshot',
    leetcode: LIVE_SNAPSHOT.leetcode,
    codechef: LIVE_SNAPSHOT.codechef,
    codeforces: mergePlatform(LIVE_SNAPSHOT.codeforces, cfResult),
    github: mergePlatform(LIVE_SNAPSHOT.github, ghResult),
  };

  if (merged.source === 'partial-live') {
    try {
      localStorage.setItem(
        LIVE_STATS_CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data: merged })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  return merged;
}

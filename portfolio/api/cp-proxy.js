import {
  PLATFORM_HANDLES,
  fetchCodeChefStats,
  fetchCodeforcesStats,
  fetchGitHubStats,
  fetchLeetCodeStats,
} from '../lib/fetchPlatformStats.js';

/**
 * Vercel Serverless Function (/api/cp-proxy)
 * Fetches live stats server-side (bypassing browser CORS) with Edge CDN caching.
 * Supports ?platform=all (default) | leetcode | codeforces | codechef | github
 */
export default async function handler(req, res) {
  const { platform = 'all', username, refresh } = req.query || {};
  const bypassCache = refresh === '1' || refresh === 'true';

  const fetchers = {
    leetcode: () => fetchLeetCodeStats(username || PLATFORM_HANDLES.leetcode),
    codeforces: () => fetchCodeforcesStats(username || PLATFORM_HANDLES.codeforces),
    codechef: () => fetchCodeChefStats(username || PLATFORM_HANDLES.codechef),
    github: () => fetchGitHubStats(username || PLATFORM_HANDLES.github),
  };

  try {
    if (platform === 'all') {
      const keys = Object.keys(fetchers);
      const settled = await Promise.allSettled(keys.map((k) => fetchers[k]()));
      const platforms = {};
      const errors = {};

      settled.forEach((result, idx) => {
        const key = keys[idx];
        if (result.status === 'fulfilled' && result.value) {
          platforms[key] = result.value;
        } else {
          errors[key] = result.reason?.message || 'Fetch failed';
        }
      });

      const okCount = Object.keys(platforms).length;
      if (bypassCache) {
        res.setHeader('Cache-Control', 'no-store');
      } else if (okCount > 0) {
        res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
      }

      return res.status(200).json({
        ok: okCount > 0,
        source: 'live',
        syncedAt: new Date().toISOString(),
        platforms,
        errors,
      });
    }

    const fetcher = fetchers[platform];
    if (!fetcher) {
      return res.status(400).json({
        ok: false,
        error: `Unsupported platform "${platform}"`,
      });
    }

    const data = await fetcher();
    res.setHeader(
      'Cache-Control',
      bypassCache ? 'no-store' : 'public, s-maxage=900, stale-while-revalidate=3600'
    );
    return res.status(200).json({
      ok: true,
      source: 'live',
      syncedAt: new Date().toISOString(),
      platform,
      data,
    });
  } catch (error) {
    return res.status(200).json({
      ok: false,
      source: 'static-fallback',
      error: error.message,
    });
  }
}

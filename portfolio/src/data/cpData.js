import liveStats from './liveStats.json';

/**
 * COMPETITIVE PROGRAMMING & GITHUB TELEMETRY DATA
 * Automatically updated via GitHub Actions (scripts/updateStats.js -> liveStats.json)
 * and refreshed live at runtime via /api/cp-proxy + public browser APIs.
 */

export const USE_LIVE_CODEFORCES = true;
export const CF_CACHE_KEY = 'somil_cf_live_cache_v1';
export const CF_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const LIVE_STATS_CACHE_KEY = 'somil_portfolio_live_stats_v2';
export const LIVE_STATS_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export const LIVE_SNAPSHOT = liveStats;
export const LEETCODE_DATA = liveStats.leetcode;
export const CODECHEF_DATA = liveStats.codechef;
export const CODEFORCES_STATIC = liveStats.codeforces;
export const GITHUB_STATIC = liveStats.github;

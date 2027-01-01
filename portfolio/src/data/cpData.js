import liveStats from './liveStats.json';
import codechefManual from './codechefManual.json';

/**
 * COMPETITIVE PROGRAMMING & GITHUB TELEMETRY DATA
 * - LeetCode, Codeforces & GitHub: synced via scripts/updateStats.js -> liveStats.json
 *   and refreshed every few hours at runtime via /api/cp-proxy + official APIs.
 * - CodeChef: maintained via src/data/codechefManual.json (no dependable public API).
 */

export const USE_LIVE_CODEFORCES = true;
export const CF_CACHE_KEY = 'somil_cf_live_cache_v2';
export const CF_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

export const LIVE_STATS_CACHE_KEY = 'somil_portfolio_live_stats_v3';
export const LIVE_STATS_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

export const LIVE_SNAPSHOT = {
  ...liveStats,
  codechef: codechefManual,
};
export const LEETCODE_DATA = liveStats.leetcode;
export const CODECHEF_MANUAL = codechefManual;
export const CODECHEF_DATA = codechefManual;
export const CODEFORCES_STATIC = liveStats.codeforces;
export const GITHUB_STATIC = liveStats.github;

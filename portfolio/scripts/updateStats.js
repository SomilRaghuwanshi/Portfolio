/**
 * Fetches latest LeetCode, Codeforces, CodeChef, and GitHub profile telemetry
 * and updates src/data/liveStats.json in place (preserving previous values if a
 * single platform temporarily fails).
 *
 * Run with: node scripts/updateStats.js (from portfolio/)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PLATFORM_HANDLES,
  fetchCodeforcesStats,
  fetchGitHubStats,
  fetchLeetCodeStats,
  mergePlatformSnapshot,
} from '../lib/fetchPlatformStats.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_PATH = path.resolve(__dirname, '../src/data/liveStats.json');
const CODECHEF_MANUAL_PATH = path.resolve(__dirname, '../src/data/codechefManual.json');

function stableStripMeta(platformObj) {
  if (!platformObj || typeof platformObj !== 'object') return platformObj;
  const { lastUpdated, source, ...rest } = platformObj;
  return rest;
}

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function runSync({ dryRun = false } = {}) {
  const existing = await readJsonSafe(SNAPSHOT_PATH, {
    syncedAt: null,
    syncStatus: {},
    leetcode: {},
    codechef: {},
    codeforces: {},
    github: {},
  });
  const codechefManual = await readJsonSafe(CODECHEF_MANUAL_PATH, null);
  const nowIso = new Date().toISOString();

  const tasks = [
    ['leetcode', () => fetchLeetCodeStats(PLATFORM_HANDLES.leetcode)],
    ['codeforces', () => fetchCodeforcesStats(PLATFORM_HANDLES.codeforces)],
    ['github', () => fetchGitHubStats(PLATFORM_HANDLES.github)],
  ];

  const settled = await Promise.allSettled(tasks.map(([, fn]) => fn()));

  const next = {
    syncedAt: existing.syncedAt,
    syncStatus: {
      ...(existing.syncStatus || {}),
      codechef: {
        ok: true,
        manual: true,
        syncedAt: codechefManual?.lastUpdated || existing.codechef?.lastUpdated || nowIso,
        note: 'Manually edited via src/data/codechefManual.json (no dependable CodeChef API)',
      },
    },
    leetcode: existing.leetcode || {},
    codechef: codechefManual || existing.codechef || {},
    codeforces: existing.codeforces || {},
    github: existing.github || {},
  };

  let anySucceeded = false;
  let dataChanged = false;

  settled.forEach((result, idx) => {
    const [key] = tasks[idx];
    if (result.status === 'fulfilled' && result.value) {
      anySucceeded = true;
      const merged = mergePlatformSnapshot(existing[key], {
        ...result.value,
        source: 'snapshot',
      });

      const prevComparable = JSON.stringify(stableStripMeta(existing[key]));
      const nextComparable = JSON.stringify(stableStripMeta(merged));
      if (prevComparable !== nextComparable) {
        dataChanged = true;
        next[key] = merged;
      } else {
        next[key] = { ...existing[key], source: 'snapshot' };
      }

      next.syncStatus[key] = { ok: true, syncedAt: nowIso };
      console.log(`[ok] ${key} synced`);
    } else {
      const reason =
        result.status === 'rejected' ? result.reason?.message || String(result.reason) : 'Empty result';
      next.syncStatus[key] = {
        ok: false,
        error: reason,
        lastSuccessAt: existing.syncStatus?.[key]?.syncedAt || null,
      };
      console.warn(`[warn] ${key} failed (keeping previous snapshot): ${reason}`);
    }
  });

  if (dataChanged) {
    next.syncedAt = nowIso;
    if (!dryRun) {
      await fs.writeFile(SNAPSHOT_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
      console.log(`Updated ${SNAPSHOT_PATH}`);
    }
  } else {
    console.log('No platform metric changes detected; liveStats.json left unchanged.');
  }

  if (!anySucceeded) {
    throw new Error('All platform fetches failed.');
  }

  return { dataChanged, next };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const dryRun = process.argv.includes('--dry-run');
  runSync({ dryRun }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

/**
 * Helper script to fetch latest Codeforces profile & contest history for SomilR.
 * Run with: node scripts/updateStats.js
 */

const HANDLE = 'SomilR';
const API = 'https://codeforces.com/api';

async function main() {
  console.log(`Fetching Codeforces data for ${HANDLE}...`);
  const [infoRes, ratingRes, statusRes] = await Promise.all([
    fetch(`${API}/user.info?handles=${HANDLE}`),
    fetch(`${API}/user.rating?handle=${HANDLE}`),
    fetch(`${API}/user.status?handle=${HANDLE}&from=1&count=1000`),
  ]);

  const [info, rating, status] = await Promise.all([
    infoRes.json(),
    ratingRes.json(),
    statusRes.json(),
  ]);

  if (info.status !== 'OK') {
    throw new Error('Failed to fetch Codeforces user.info');
  }

  const user = info.result[0];
  const solved = new Set(
    (status.result || [])
      .filter((s) => s.verdict === 'OK' && s.problem)
      .map((s) => `${s.problem.contestId}-${s.problem.index}`)
  );

  console.log({
    handle: user.handle,
    rank: user.rank,
    rating: user.rating,
    maxRating: user.maxRating,
    contests: (rating.result || []).length,
    uniqueSolved: solved.size,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

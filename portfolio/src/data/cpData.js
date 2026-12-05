/**
 * COMPETITIVE PROGRAMMING TELEMETRY DATA
 * Separate from src/data/content.js for clean maintenance.
 * Static datasets are used for LeetCode and CodeChef; Codeforces supports live browser fetch.
 */

export const USE_LIVE_CODEFORCES = true;
export const CF_CACHE_KEY = 'somil_cf_live_cache_v1';
export const CF_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Deterministic realistic SAMPLE 52-week heatmap matching 1,706 submissions, 313 active days, max streak 98
function buildLeetCodeSampleHeatmap() {
  const weeks = 52;
  const totalDays = weeks * 7;
  const endDate = new Date('2026-12-05T00:00:00');
  const cells = [];

  // Create a 98-day active streak window and distribute remaining 215 active days across the year
  const activeFlags = new Array(totalDays).fill(false);
  const streakEnd = totalDays - 14;
  const streakStart = streakEnd - 98 + 1;
  for (let i = streakStart; i <= streakEnd; i++) {
    activeFlags[i] = true;
  }

  let activeCount = 98;
  let idx = 0;
  while (activeCount < 313 && idx < totalDays) {
    if (!activeFlags[idx]) {
      // Deterministic pattern to reach exactly 313 active days
      if ((idx * 7 + 3) % 10 < 8) {
        activeFlags[idx] = true;
        activeCount++;
      }
    }
    idx++;
  }

  // Distribute counts summing to exactly 1,706 submissions
  const counts = activeFlags.map((isActive, i) => {
    if (!isActive) return 0;
    return 4 + ((i * 5 + 2) % 4); // 4..7 initially
  });

  let currentSum = counts.reduce((a, b) => a + b, 0);
  let cursor = 0;
  while (currentSum !== 1706 && cursor < totalDays * 4) {
    const pos = cursor % totalDays;
    if (activeFlags[pos]) {
      if (currentSum > 1706 && counts[pos] > 1) {
        counts[pos]--;
        currentSum--;
      } else if (currentSum < 1706 && counts[pos] < 14) {
        counts[pos]++;
        currentSum++;
      }
    }
    cursor++;
  }

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - (totalDays - 1 - i));
    const count = counts[i];
    const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
    cells.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }

  return cells;
}

export const LEETCODE_DATA = {
  platform: 'LeetCode',
  username: 'Somil_Raghu7719',
  displayName: 'SomilRaghuwanshi19',
  url: 'https://leetcode.com/u/Somil_Raghu7719',
  lastUpdated: '2026-12-05',
  contestRating: 1832,
  maxRating: 1832,
  topPercent: 7.21,
  globalRank: 63099,
  globalTotal: 894850,
  contestsAttended: 28,
  profileRank: 79887,
  solved: { easy: 249, medium: 468, hard: 51, total: 768 },
  totals: { easy: 978, medium: 2155, hard: 996, all: 4129 },
  attempting: 23,
  badgesCount: 4,
  badges: [
    { name: '200 Days Badge 2026', detail: 'Most recent · 200+ active days' },
    { name: '100 Days Badge 2026', detail: 'Consistent daily cadence' },
    { name: '50 Days Badge 2026', detail: 'Early-year milestone' },
    { name: 'Annual LeetCode Badge', detail: 'Contest & daily solver' },
  ],
  submissionsPastYear: 1706,
  activeDays: 313,
  maxStreak: 98,
  // APPROXIMATE, replace me: 28 contest points Apr 2026 -> Nov 2026 rising realistically to 1832
  ratingHistory: [
    { contest: 'Weekly 495', date: '2026-04-05', rank: 7840, delta: '+38', rating: 1418 },
    { contest: 'Biweekly 179', date: '2026-04-12', rank: 6410, delta: '+44', rating: 1462 },
    { contest: 'Weekly 496', date: '2026-04-19', rank: 7920, delta: '-19', rating: 1443 },
    { contest: 'Weekly 497', date: '2026-04-26', rank: 5120, delta: '+52', rating: 1495 },
    { contest: 'Biweekly 180', date: '2026-05-03', rank: 4680, delta: '+36', rating: 1531 },
    { contest: 'Weekly 498', date: '2026-05-10', rank: 5890, delta: '-24', rating: 1507 },
    { contest: 'Weekly 499', date: '2026-05-17', rank: 4210, delta: '+41', rating: 1548 },
    { contest: 'Biweekly 181', date: '2026-05-24', rank: 3740, delta: '+34', rating: 1582 },
    { contest: 'Weekly 500', date: '2026-05-31', rank: 4410, delta: '-16', rating: 1566 },
    { contest: 'Weekly 501', date: '2026-06-07', rank: 3290, delta: '+39', rating: 1605 },
    { contest: 'Biweekly 182', date: '2026-06-14', rank: 2980, delta: '+28', rating: 1633 },
    { contest: 'Weekly 502', date: '2026-06-21', rank: 3860, delta: '-21', rating: 1612 },
    { contest: 'Weekly 503', date: '2026-06-28', rank: 2540, delta: '+43', rating: 1655 },
    { contest: 'Biweekly 183', date: '2026-07-05', rank: 2310, delta: '+26', rating: 1681 },
    { contest: 'Weekly 504', date: '2026-07-12', rank: 2790, delta: '-14', rating: 1667 },
    { contest: 'Weekly 505', date: '2026-07-19', rank: 2040, delta: '+35', rating: 1702 },
    { contest: 'Biweekly 184', date: '2026-07-26', rank: 1920, delta: '+24', rating: 1726 },
    { contest: 'Weekly 506', date: '2026-08-02', rank: 2450, delta: '-18', rating: 1708 },
    { contest: 'Weekly 507', date: '2026-08-16', rank: 1740, delta: '+31', rating: 1739 },
    { contest: 'Biweekly 185', date: '2026-08-30', rank: 1610, delta: '+22', rating: 1761 },
    { contest: 'Weekly 508', date: '2026-09-06', rank: 2120, delta: '-15', rating: 1746 },
    { contest: 'Weekly 509', date: '2026-09-20', rank: 1490, delta: '+27', rating: 1773 },
    { contest: 'Biweekly 186', date: '2026-09-27', rank: 1380, delta: '+19', rating: 1792 },
    { contest: 'Weekly 510', date: '2026-10-11', rank: 1780, delta: '-11', rating: 1781 },
    { contest: 'Weekly 511', date: '2026-10-25', rank: 1310, delta: '+24', rating: 1805 },
    { contest: 'Biweekly 187', date: '2026-11-08', rank: 1210, delta: '+16', rating: 1821 },
    { contest: 'Weekly 512', date: '2026-11-15', rank: 1460, delta: '-9', rating: 1812 },
    { contest: 'Weekly 513', date: '2026-11-29', rank: 1090, delta: '+20', rating: 1832 },
  ],
  // SAMPLE DATA, replace me
  topTopics: [
    { name: 'Arrays & Prefix Sums', count: 294 },
    { name: 'Dynamic Programming', count: 168 },
    { name: 'Hash Table & Counting', count: 162 },
    { name: 'Two Pointers & Sliding Window', count: 138 },
    { name: 'Binary Search', count: 124 },
    { name: 'Trees & BFS / DFS', count: 119 },
    { name: 'Graphs & Shortest Path', count: 96 },
    { name: 'Greedy & Sorting', count: 92 },
  ],
  heatmap: buildLeetCodeSampleHeatmap(),
};

export const CODECHEF_DATA = {
  platform: 'CodeChef',
  username: 'somilraghu1',
  url: 'https://www.codechef.com/users/somilraghu1',
  lastUpdated: '2026-12-02',
  rating: 1462,
  division: 'Div 3',
  maxRating: 1462,
  stars: 2,
  league: 'Bronze',
  globalRank: 31580,
  countryRank: 30035,
  contests: 14,
  totalSolved: 328,
  latestContest: { name: 'Starters 267', rank: 574, change: '+30', date: '2026-12-02' },
  // APPROXIMATE, replace me: 14 values read from graph (oldest first)
  ratingHistory: [
    { contest: 'Starters 218', date: '2026-01-07', rank: 3820, delta: '+1005', rating: 1005 },
    { contest: 'Starters 223', date: '2026-02-11', rank: 2410, delta: '+145', rating: 1150 },
    { contest: 'Starters 226', date: '2026-03-04', rank: 1940, delta: '+95', rating: 1245 },
    { contest: 'Starters 227', date: '2026-03-11', rank: 2680, delta: '-17', rating: 1228 },
    { contest: 'Starters 229', date: '2026-03-25', rank: 1790, delta: '+42', rating: 1270 },
    { contest: 'Starters 230', date: '2026-04-01', rank: 2890, delta: '-45', rating: 1225 },
    { contest: 'Starters 231', date: '2026-04-08', rank: 1640, delta: '+43', rating: 1268 },
    { contest: 'Starters 241', date: '2026-06-17', rank: 1320, delta: '+62', rating: 1330 },
    { contest: 'Starters 242', date: '2026-06-24', rank: 1180, delta: '+55', rating: 1385 },
    { contest: 'Starters 258', date: '2026-10-07', rank: 1090, delta: '+23', rating: 1408 },
    { contest: 'Starters 259', date: '2026-10-14', rank: 980, delta: '+17', rating: 1425 },
    { contest: 'Starters 260', date: '2026-10-21', rank: 1490, delta: '-35', rating: 1390 },
    { contest: 'Starters 266', date: '2026-11-25', rank: 790, delta: '+42', rating: 1432 },
    { contest: 'Starters 267', date: '2026-12-02', rank: 574, delta: '+30', rating: 1462 },
  ],
  starBands: [
    { label: '1★', y1: 0, y2: 1399 },
    { label: '2★', y1: 1400, y2: 1599 },
    { label: '3★', y1: 1600, y2: 1799 },
    { label: '4★', y1: 1800, y2: 1999 },
    { label: '5★', y1: 2000, y2: 2199 },
  ],
  badges: [
    { name: 'Contest Contender', detail: 'Bronze Tier' },
    { name: 'Problem Solver', detail: 'Silver · 250+ problems' },
    { name: 'Daily Streak', detail: 'Silver · 25 days' },
    { name: 'C++ Skill Test', detail: '93% Score' },
  ],
  // SAMPLE DATA, replace me
  topTopics: [
    { name: 'Constructive & Greedy', count: 96 },
    { name: 'Math & Modular Arithmetic', count: 78 },
    { name: 'Sorting & Binary Search', count: 64 },
    { name: 'Arrays & Subarrays', count: 58 },
    { name: 'Strings', count: 44 },
    { name: 'Bitwise Operations', count: 35 },
    { name: 'Dynamic Programming', count: 29 },
    { name: 'Number Theory', count: 24 },
  ],
  heatmap: buildLeetCodeSampleHeatmap().map((c, i) => ({
    ...c,
    count: c.count > 0 ? Math.max(0, (i % 5 === 0 ? Math.min(6, c.count) : 0)) : 0,
    level: c.count > 0 && i % 5 === 0 ? Math.min(4, Math.ceil(c.count / 2)) : 0,
  })),
};

export const CODEFORCES_STATIC = {
  platform: 'Codeforces',
  handle: 'SomilR',
  url: 'https://codeforces.com/profile/SomilR',
  lastUpdated: '2026-11-30',
  rank: 'Newbie',
  maxRank: 'Newbie',
  rating: 1019,
  maxRating: 1060,
  contribution: 0,
  registered: 'about 13 months ago',
  contests: 7,
  solvedCount: null, // Populated automatically when live Codeforces user.status loads
  difficultyBuckets: [],
  // APPROXIMATE, replace me: Jan 2026 -> Nov 2026 peaking at 1060 mid-Nov and ending at 1019
  ratingHistory: [
    { contest: 'CF Round 1002 (Div. 4)', date: '2026-01-18', rank: 9840, delta: '+388', rating: 388 },
    { contest: 'CF Round 1011 (Div. 3)', date: '2026-03-02', rank: 7420, delta: '+240', rating: 628 },
    { contest: 'CF Round 1020 (Div. 3)', date: '2026-04-19', rank: 6180, delta: '+162', rating: 790 },
    { contest: 'Edu Round 178 (Div. 2)', date: '2026-06-08', rank: 5490, delta: '+88', rating: 878 },
    { contest: 'CF Round 1036 (Div. 4)', date: '2026-07-26', rank: 4610, delta: '+76', rating: 954 },
    { contest: 'CF Round 1058 (Div. 3)', date: '2026-11-12', rank: 3180, delta: '+128', rating: 1060 },
    { contest: 'CF Round 1061 (Div. 2)', date: '2026-11-28', rank: 4840, delta: '-41', rating: 1019 },
  ],
  rankBands: [
    { label: 'Newbie', y1: 0, y2: 1199 },
    { label: 'Pupil', y1: 1200, y2: 1399 },
    { label: 'Specialist', y1: 1400, y2: 1599 },
    { label: 'Expert', y1: 1600, y2: 1899 },
    { label: 'CM', y1: 1900, y2: 2099 },
  ],
  // SAMPLE DATA, replace me (overridden when live user.status loads)
  topTopics: [
    { name: 'implementation', count: 48 },
    { name: 'math', count: 36 },
    { name: 'greedy', count: 33 },
    { name: 'brute force', count: 24 },
    { name: 'strings', count: 19 },
    { name: 'sortings', count: 16 },
    { name: 'binary search', count: 12 },
    { name: 'constructive algorithms', count: 10 },
  ],
  heatmap: buildLeetCodeSampleHeatmap().map((c, i) => ({
    ...c,
    count: c.count > 0 && i % 6 === 0 ? Math.min(5, c.count) : 0,
    level: c.count > 0 && i % 6 === 0 ? Math.min(4, Math.ceil(c.count / 2)) : 0,
  })),
  badges: [
    { name: 'Rank: Newbie', detail: 'Current rating 1,019' },
    { name: 'Peak Rating: 1,060', detail: 'Mid-Nov 2026 · Newbie' },
    { name: 'Registered', detail: 'About 13 months ago' },
    { name: 'Contribution', detail: '0' },
  ],
};

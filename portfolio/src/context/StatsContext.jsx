import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LIVE_SNAPSHOT } from '../data/cpData';
import { fetchAllLiveStats, getCachedLiveStats } from '../utils/liveStatsApi';

const StatsContext = createContext({
  leetcode: LIVE_SNAPSHOT.leetcode,
  codechef: LIVE_SNAPSHOT.codechef,
  codeforces: LIVE_SNAPSHOT.codeforces,
  github: LIVE_SNAPSHOT.github,
  syncedAt: LIVE_SNAPSHOT.syncedAt,
  source: 'snapshot',
  loading: false,
  refreshing: false,
  refreshAll: async () => {},
});

export function StatsProvider({ children }) {
  const [state, setState] = useState(() => {
    const cached = getCachedLiveStats();
    return {
      leetcode: cached?.leetcode || LIVE_SNAPSHOT.leetcode,
      codechef: cached?.codechef || LIVE_SNAPSHOT.codechef,
      codeforces: cached?.codeforces || LIVE_SNAPSHOT.codeforces,
      github: cached?.github || LIVE_SNAPSHOT.github,
      syncedAt: cached?.syncedAt || LIVE_SNAPSHOT.syncedAt,
      source: cached ? 'cached' : 'snapshot',
    };
  });
  const [loading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh) {
      const cached = getCachedLiveStats();
      if (cached) {
        setState({
          leetcode: cached.leetcode || LIVE_SNAPSHOT.leetcode,
          codechef: cached.codechef || LIVE_SNAPSHOT.codechef,
          codeforces: cached.codeforces || LIVE_SNAPSHOT.codeforces,
          github: cached.github || LIVE_SNAPSHOT.github,
          syncedAt: cached.syncedAt || LIVE_SNAPSHOT.syncedAt,
          source: 'cached',
        });
        return;
      }
    }

    setRefreshing(true);

    try {
      const next = await fetchAllLiveStats({ forceRefresh, skipLocalCache: forceRefresh });
      setState({
        leetcode: next.leetcode || LIVE_SNAPSHOT.leetcode,
        codechef: next.codechef || LIVE_SNAPSHOT.codechef,
        codeforces: next.codeforces || LIVE_SNAPSHOT.codeforces,
        github: next.github || LIVE_SNAPSHOT.github,
        syncedAt: next.syncedAt || LIVE_SNAPSHOT.syncedAt,
        source: next.source || 'snapshot',
      });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats(false);
  }, [loadStats]);

  const refreshAll = useCallback(() => loadStats(true), [loadStats]);

  return (
    <StatsContext.Provider
      value={{
        ...state,
        loading,
        refreshing,
        refreshAll,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
}

export function usePortfolioStats() {
  return useContext(StatsContext);
}

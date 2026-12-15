import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LIVE_SNAPSHOT } from '../data/cpData';
import { fetchAllLiveStats } from '../utils/liveStatsApi';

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
  const [state, setState] = useState({
    leetcode: LIVE_SNAPSHOT.leetcode,
    codechef: LIVE_SNAPSHOT.codechef,
    codeforces: LIVE_SNAPSHOT.codeforces,
    github: LIVE_SNAPSHOT.github,
    syncedAt: LIVE_SNAPSHOT.syncedAt,
    source: 'snapshot',
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const next = await fetchAllLiveStats({ forceRefresh });
      setState({
        leetcode: next.leetcode || LIVE_SNAPSHOT.leetcode,
        codechef: next.codechef || LIVE_SNAPSHOT.codechef,
        codeforces: next.codeforces || LIVE_SNAPSHOT.codeforces,
        github: next.github || LIVE_SNAPSHOT.github,
        syncedAt: next.syncedAt || LIVE_SNAPSHOT.syncedAt,
        source: next.source || 'snapshot',
      });
    } finally {
      setLoading(false);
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

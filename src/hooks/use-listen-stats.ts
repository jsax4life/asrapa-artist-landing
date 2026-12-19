import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { fetchCatalogSummary, fetchListenStats, type StatsPeriod } from '@/lib/listen-stats';

/** L'identifiant de l'artiste fait partie de la clé : pas de mélange entre deux comptes sur un même ordinateur. */
export function useListenStats(initial: StatsPeriod = '30d') {
  const { user } = useAuth();
  const [period, setPeriod] = useState<StatsPeriod>(initial);
  const query = useQuery({
    queryKey: ['listen-stats', user?.id, period],
    queryFn: () => fetchListenStats(period),
    staleTime: 60 * 1000,
    retry: 1,
  });
  return {
    period,
    setPeriod,
    state: query.isError ? ('error' as const) : query.data?.state ?? ('loading' as const),
    stats: query.data?.state === 'ready' ? query.data.stats : null,
  };
}

export function useCatalogSummary() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['catalog-summary', user?.id], queryFn: fetchCatalogSummary, staleTime: 60 * 1000, retry: 1 });
}

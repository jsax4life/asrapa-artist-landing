import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyLegend } from '@/lib/legend';

/** Null : AsraPa Legend n'est pas ouvert sur le serveur. Le menu et la page partagent la même réponse. */
export function useMyLegend() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['my-legend', user?.id], queryFn: fetchMyLegend, retry: 1, staleTime: 60_000 });
}

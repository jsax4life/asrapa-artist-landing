import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyRegie } from '@/lib/regie';

export const useRegieKey = () => ['my-regie', useAuth().user?.id];

/** Null : la Régie n'est pas ouverte sur le serveur. Le menu et la page partagent la même réponse. */
export function useMyRegie() {
  return useQuery({ queryKey: useRegieKey(), queryFn: fetchMyRegie, retry: 1, staleTime: 60_000 });
}

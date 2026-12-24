import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { fetchCardAccount } from '@/lib/prepaid';

/** Null : la carte n'est pas ouverte sur le serveur. Le menu et la page partagent la même réponse. */
export function useCardAccount() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['prepaid-card', user?.id], queryFn: fetchCardAccount, retry: 1, staleTime: 30_000 });
}

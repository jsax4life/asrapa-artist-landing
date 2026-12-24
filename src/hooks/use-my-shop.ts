import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { fetchMyShop } from '@/lib/shop';

/** Null : la boutique n'est pas ouverte sur le serveur. Le menu et la page partagent la même réponse. */
export function useMyShop() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['my-shop', user?.id], queryFn: fetchMyShop, retry: 1, staleTime: 30_000 });
}

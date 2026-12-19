import { useQuery } from '@tanstack/react-query';
import { api, type LandingStats } from '@/lib/api';
import { fetchLandingSpotlight, type LandingSpotlight } from '@/lib/landing-spotlight';

/** Aligné sur le cache serveur des deux routes publiques. */
const FIVE_MINUTES = 5 * 60 * 1000;

export function useLandingStats() {
  return useQuery<LandingStats>({
    queryKey: ['landing-stats'],
    queryFn: () => api.getLandingStats(),
    staleTime: FIVE_MINUTES,
  });
}

export function useLandingSpotlight() {
  return useQuery<LandingSpotlight>({
    queryKey: ['landing-spotlight'],
    queryFn: fetchLandingSpotlight,
    staleTime: FIVE_MINUTES,
  });
}

/** Format français : espace insécable comme séparateur de milliers. */
export function formatNombre(n: number, language: string): string {
  const locale = language.startsWith('fr') ? 'fr-FR' : 'en-US';
  return new Intl.NumberFormat(locale).format(n).replace(/[\u202F\s]/g, '\u00A0');
}

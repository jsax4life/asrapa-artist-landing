import { api, ApiError } from '@/lib/api';

/** Réponse de GET /artist/analytics/shorts (« Mes titres en Shorts »). Chiffres réels de la base. */
export interface ShortsStats {
  totals: {
    shorts: number;
    creators: number;
    views: number;
    likes: number;
    shares: number;
    last30Days: number;
    /** Écoutes complètes lancées depuis un Short (journal des écoutes, source « short »). */
    listensFromShorts: { last30Days: number; total: number };
  };
  titles: {
    song: { id: string; title: string; duration: number | null; coverPhotoUrl: string | null };
    shorts: number;
    creators: number;
    views: number;
    likes: number;
    shares: number;
    last7Days: number;
  }[];
  topShorts: {
    id: string;
    caption: string;
    thumbnailUrl: string | null;
    videoUrl: string | null;
    creator: { username: string | null; photo: string | null } | null;
    songTitle: string | null;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    challenge: { id: string; title: string; pickedByArtist: boolean } | null;
    createdAt: string;
  }[];
  challenges: {
    id: string;
    title: string;
    instructions: string;
    song: { id: string; title: string } | null;
    startsAt: string;
    endsAt: string;
    status: 'active' | 'ended';
    isOpen: boolean;
    participations: number;
    picksCount: number;
  }[];
}

/**
 * ready : chiffres disponibles ; soon : le serveur en ligne ne propose pas encore la page (404, module éteint) ;
 * locked : non comprise dans l'abonnement (403). Même logique que les statistiques d'écoute.
 */
export type ShortsStatsResult = { state: 'ready'; stats: ShortsStats } | { state: 'soon' } | { state: 'locked' };

export async function fetchShortsStats(): Promise<ShortsStatsResult> {
  try {
    return { state: 'ready', stats: await api.getShortsStats() };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { state: 'soon' };
    if (error instanceof ApiError && error.status === 403) return { state: 'locked' };
    throw error;
  }
}

/** Titres qui ont au moins un Short, puis ceux qui n'en ont pas encore (pour proposer d'en lancer un). */
export function splitTitles(stats: ShortsStats | null) {
  const titles = stats?.titles ?? [];
  return { withShorts: titles.filter((t) => t.shorts > 0), without: titles.filter((t) => t.shorts === 0) };
}

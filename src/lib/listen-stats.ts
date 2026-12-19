import { api, ApiError, type UploadedSong } from '@/lib/api';

export type StatsPeriod = '7d' | '30d' | '90d' | '12m';
export const STATS_PERIODS: StatsPeriod[] = ['7d', '30d', '90d', '12m'];

/** Réponse de GET /artist/analytics/listens. `null` veut dire « on ne sait pas », jamais zéro. */
export interface ListenStats {
  period: StatsPeriod;
  from: string;
  to: string;
  trackingSince: string | null;
  allTime: { listens: number; songs: number; songsOnline: number; followers: number; shortsOnMySongs: number };
  /** Depuis le début. */
  engagement: { likes: number; playlists: number; downloads: number };
  shortsOnMySongsInPeriod: number;
  listens: { total: number; fromShorts: number; previousTotal: number | null; verified: number | null } | null;
  listeners: { total: number; new: number | null; loyal: number; engaged: number } | null;
  granularity: 'day' | 'month';
  series: { date: string; direct: number | null; shorts: number | null; listeners: number | null }[];
  topSongs: { id: string; title: string; coverPhotoUrl?: string; duration?: number; listens: number; shorts: number }[];
  sources: { source: string; listens: number }[];
  cities: { top: { city: string; listeners: number }[]; others: number; unknown: number };
  /** null : trop peu d'âges connus pour les montrer sans risque de reconnaître quelqu'un. */
  ages: { bands: { band: string; listeners: number }[]; unknown: number } | null;
  revenue: null;
}

/**
 * ready : statistiques disponibles ; soon : le serveur en ligne ne les propose pas encore (404) ;
 * locked : non comprises dans l'abonnement (403).
 */
export type ListenStatsResult = { state: 'ready'; stats: ListenStats } | { state: 'soon' } | { state: 'locked' };

export async function fetchListenStats(period: StatsPeriod): Promise<ListenStatsResult> {
  try {
    return { state: 'ready', stats: await api.getListenStats(period) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { state: 'soon' };
    if (error instanceof ApiError && error.status === 403) return { state: 'locked' };
    throw error;
  }
}

/** Titres déjà publiés : total des écoutes depuis le début et dernières sorties. */
export interface CatalogSummary {
  songs: number;
  listens: number;
  latest: UploadedSong[];
}

export async function fetchCatalogSummary(): Promise<CatalogSummary> {
  const songs: UploadedSong[] = [];
  let total = 0;
  for (let page = 1, more = true; more && page <= 50; page += 1) {
    const response = await api.getUploadedSongs(page, 100);
    songs.push(...(response.data?.songs ?? []));
    total = response.pagination?.totalSongs ?? songs.length;
    more = response.pagination?.hasNextPage ?? false;
  }
  return { songs: total, listens: songs.reduce((sum, song) => sum + (song.streams || 0), 0), latest: songs.slice(0, 4) };
}

/** Part en %, ou null si le total est inconnu ou nul. */
export const sharePercent = (part?: number, total?: number): number | null =>
  part === undefined || !total ? null : Math.round((part / total) * 100);

/** Évolution en %, ou null si elle n'a pas de sens (pas de période précédente connue, ou zéro écoute). */
export function changePercent(current: number, previous: number | null): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** 'AAAA-MM-JJ' (jour) ou 'AAAA-MM' (mois), affiché sans décalage de fuseau. */
export function formatDay(day: string, language: string): string {
  if (day.length === 7) return new Date(`${day}-15T12:00:00`).toLocaleDateString(language, { month: 'short', year: '2-digit' });
  return new Date(`${day}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'short' });
}

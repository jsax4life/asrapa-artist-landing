/** « Mes distinctions » (/artist/legend). Tout est compté par le serveur : l'artiste n'a rien à demander. */
import { apiClient, ApiError } from './api';

export type LegendLevel = 'silver' | 'gold' | 'platinum' | 'diamond';

export interface LegendSong {
  songId: string;
  title: string;
  coverUrl: string | null;
  qualified: number;
  subscribers: number;
  phones: number;
  reached: LegendLevel | null;
  next: { level: LegendLevel; threshold: number } | null;
  /** Seuil atteint : vérification de 15 jours, puis comité. */
  review: { level: LegendLevel; step: 'verification' | 'committee'; endsAt: string } | null;
}

export interface LegendCertificate {
  id: string;
  number: string;
  level: LegendLevel;
  grantedAt: string;
  verifiedListeners: number;
  songTitle: string;
  artistName: string;
  prime: number;
  primePaid: boolean;
}

export interface MyLegend {
  /** Faux avant le lancement officiel : rien n'est encore compté. */
  launched: boolean;
  launchDate: string | null;
  minPlays: number;
  levels: { level: LegendLevel; threshold: number; prime: number; granted: number }[];
  songsCount: number;
  artistListeners: number;
  songs: LegendSong[];
  certificates: LegendCertificate[];
  ranks: { songId: string; title: string; genre: string; rank: number }[];
}

/** Null tant qu'AsraPa Legend n'est pas ouvert sur le serveur (404). */
export async function fetchMyLegend(): Promise<MyLegend | null> {
  try {
    return (await apiClient.request({ url: '/artist/legend' })).data.data as MyLegend;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Part du chemin déjà faite, de 0 à 100. */
export const progressOf = (song: LegendSong) =>
  song.next ? Math.min(100, Math.floor((song.qualified / Math.max(song.next.threshold, 1)) * 100)) : 100;

/** AsraPa Régie : packs d'affichage, demandes et suivi. Les tarifs viennent du serveur. */
import { apiClient, ApiError } from './api';

export const SUPPORT_TYPES = ['news_board', 'panel_4x3', 'panel_6x3', 'presence_plus'] as const;
export type SupportType = (typeof SUPPORT_TYPES)[number];
export type CampaignStatus = 'requested' | 'reserved' | 'paid' | 'running' | 'ended' | 'cancelled';

export interface RegiePack {
  id: string;
  price: number;
  renewal: number | null;
  digital: { weeks: number; posts: number; videos: number };
  needs: Record<SupportType, number>;
}

export interface MyCampaign {
  id: string;
  pack: string;
  month: string;
  price: number;
  subject?: string;
  status: CampaignStatus;
  photos: string[];
  supports: { type: SupportType; name: string; place: string }[];
  ads: { id: string; title: string; placement: string; views: number; clicks: number }[];
  createdAt: string;
  cancelReason?: string | null;
}

export interface MyRegie { packs: RegiePack[]; campaigns: MyCampaign[] }
export interface RegieRequest { pack: string; month: string; phone: string; subject: string; clientName?: string }

/** Null tant que la Régie n'est pas ouverte sur le serveur (404). */
async function orNull<T>(url: string): Promise<T | null> {
  try {
    return (await apiClient.request({ url })).data.data as T;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const fetchMyRegie = () => orNull<MyRegie>('/artist/regie');
export const fetchPublicPacks = async () => (await orNull<{ packs: RegiePack[] }>('/regie/packs'))?.packs ?? null;

export const requestAsArtist = (body: RegieRequest) => apiClient.request({ method: 'post', url: '/artist/regie/requests', data: body });
export const requestAsAdvertiser = (body: RegieRequest) => apiClient.request({ method: 'post', url: '/regie/requests', data: body });

/** Mois proposés (AAAA-MM, heure du Tchad) : dès le mois prochain, le temps d'imprimer et de poser. */
export function bookableMonths(count = 6, now = new Date()): string[] {
  const chad = new Date(now.getTime() + 3_600_000);
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(chad.getUTCFullYear(), chad.getUTCMonth() + 1 + i, 1)).toISOString().slice(0, 7));
}

export const monthName = (month: string, language: string) =>
  new Date(`${month}-15T12:00:00Z`).toLocaleDateString(language, { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const STEPS: CampaignStatus[] = ['requested', 'reserved', 'paid', 'running', 'ended'];
/** Étapes déjà franchies, pour la barre de suivi. */
export const stepsDone = (status: CampaignStatus) => STEPS.indexOf(status) + 1;

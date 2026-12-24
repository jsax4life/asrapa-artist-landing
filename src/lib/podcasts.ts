/** Podcasts et sketchs, côté créateur (/artist/podcasts). Rien n'est publié sans l'accord de l'équipe AsraPa. */
import type { AxiosRequestConfig } from 'axios';
import { apiClient, ApiError } from './api';
import { sendInParts } from './audioUpload';
import { audioType } from './radio';

export type ShowKind = 'podcast' | 'sketch';
/** pending : à écouter par l'équipe ; accepted : accepté, à payer ; published : payé et en ligne. */
export type EpisodeStatus = 'pending' | 'accepted' | 'published' | 'rejected';
/** due : à payer ; processing : demande partie, l'accord sur le téléphone est attendu ; received : payé. */
export type PaymentStatus = 'due' | 'processing' | 'received';
export interface Named {
  slug: string;
  name: string;
}

export interface Show {
  id: string;
  kind: ShowKind;
  title: string;
  description: string;
  category: Named;
  language: Named;
  coverUrl: string | null;
  status: 'active' | 'hidden';
  episodes: Record<EpisodeStatus, number>;
  plays: number;
  followers: number;
}

export interface Episode {
  id: string;
  title: string;
  description: string;
  durationSeconds: number;
  status: EpisodeStatus;
  rejectReason: string | null;
  createdAt: string;
  publishedAt: string | null;
  plays: number;
  payment: { status: PaymentStatus };
}

export interface PodcastOptions {
  categories: Named[];
  languages: Named[];
  sketchCategory: string;
  maxAudioMegabytes: number;
  maxShows: number;
  /** required : faux pendant la période d'essai, un épisode accepté paraît alors sans paiement. available : mobile money ouvert. */
  payment: { price: number; credits: number; available: boolean; required: boolean };
}

export interface PayMethod {
  id: string;
  name: string;
  phoneCountryCode: string;
}

export interface ShowFields {
  kind: ShowKind;
  title: string;
  description: string;
  category: string;
  language: string;
}

/** ready : module ouvert ; soon : le serveur en ligne ne le propose pas encore (404). */
export type Studio = { state: 'ready'; shows: Show[]; options: PodcastOptions } | { state: 'soon' };

const URL = '/artist/podcasts';
const call = async <T>(config: AxiosRequestConfig): Promise<T> => (await apiClient.request({ ...config, url: `${URL}${config.url}` })).data?.data;

export async function fetchStudio(): Promise<Studio> {
  try {
    const [options, { shows }] = await Promise.all([call<PodcastOptions>({ url: '/options' }), call<{ shows: Show[] }>({ url: '/' })]);
    return { state: 'ready', options, shows };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { state: 'soon' };
    throw error;
  }
}

export const createShow = (data: ShowFields) => call<{ show: { id: string } }>({ method: 'POST', url: '/', data }).then((d) => d.show.id);
export const updateShow = (id: string, data: Partial<ShowFields>) => call({ method: 'PATCH', url: `/${id}`, data });
export const deleteShow = (id: string) => call({ method: 'DELETE', url: `/${id}` });
export const sendCover = (id: string, file: File) =>
  call({ method: 'POST', url: `/${id}/cover`, data: file, headers: { 'Content-Type': file.type } });
export const fetchEpisodes = (id: string) => call<{ episodes: Episode[] }>({ url: `/${id}/episodes` }).then((d) => d.episodes);
export const deleteEpisode = (id: string) => call({ method: 'DELETE', url: `/episodes/${id}` });

export const fetchPayMethods = () => call<{ methods: PayMethod[] }>({ url: '/payment-methods' }).then((d) => d.methods);
/** Le serveur attend l'intégrateur jusqu'à 90 secondes (trois échanges). */
export const payEpisode = (id: string, data: { method: string; phoneNumber: string }) =>
  call({ method: 'POST', url: `/episodes/${id}/payment`, data, timeout: 100 * 1000 });
export const refreshPayment = (id: string) =>
  call<{ payment: { status: PaymentStatus | 'failed' } }>({ url: `/episodes/${id}/payment`, timeout: 40 * 1000 }).then((d) => d.payment);

/** Clé de podcasts.payment.errors.* pour une erreur de paiement. */
export const paymentErrorKey = (error: unknown) => {
  const status = error instanceof ApiError ? error.status : -1;
  return status === 400 ? 'invalid' : status === 409 ? 'changed' : status === 429 ? 'tooMany' : status === 0 ? 'network' : 'failed';
};

const isBusy = (error: unknown) => error instanceof ApiError && error.status >= 502 && error.status <= 504;
const isTemporary = (error: unknown) => error instanceof ApiError && (error.status === 0 || isBusy(error));

/** Le texte à montrer : celui du serveur, sauf quand il n'a pas pu répondre lui-même. */
export const errorText = (error: unknown, fallback: { busy: string; other: string }) =>
  isBusy(error) ? fallback.busy : error instanceof ApiError ? error.message : fallback.other;

export async function sendEpisode(
  showId: string,
  audio: { file: File; type: string; seconds: number },
  fields: { title: string; description: string },
  onProgress: (percent: number) => void
) {
  const audioKey = await sendInParts(audio.file, {
    open: () => call({ method: 'POST', url: '/uploads', data: { contentType: audio.type, sizeBytes: audio.file.size } }),
    sendPart: (params, data, onLoaded) =>
      call({
        method: 'POST',
        url: '/uploads/part',
        params,
        data,
        headers: { 'Content-Type': 'application/octet-stream' },
        timeout: 10 * 60 * 1000,
        onUploadProgress: (e) => onLoaded(e.loaded),
      }),
    finish: (data) => call({ method: 'POST', url: '/uploads/finish', data }),
    canRetry: isTemporary,
    onProgress,
  });
  await call({ method: 'POST', url: `/${showId}/episodes`, data: { ...fields, durationSeconds: audio.seconds, audioKey } });
}

export const MAX_EPISODE_SECONDS = 6 * 3600;

/** Ce qui empêche d'envoyer ce fichier (clé podcasts.send.*), ou null. */
export const audioProblem = (file: { name: string; type: string; size: number }, maxMegabytes: number) =>
  !audioType(file) ? 'fileType' : file.size > maxMegabytes * 1024 * 1024 ? 'fileSize' : null;

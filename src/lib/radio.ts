/**
 * Espace des radios partenaires (Replay Radio).
 * La radio a son propre compte, créé par AsraPa : rien à voir avec la session d'un artiste. Le serveur
 * ne lui montre que ses émissions. La session s'efface à la fermeture du navigateur, car l'ordinateur
 * d'un studio est souvent partagé.
 */
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { sendInParts } from './audioUpload';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
const SESSION_KEY = 'asrapa_radio_session';
export const MAX_AUDIO_BYTES = 300 * 1024 * 1024;
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export type EpisodeStatus = 'pending' | 'published' | 'rejected' | 'deleted';

export interface RadioSession {
  accessToken: string;
  refreshToken: string;
  name: string;
  email: string;
  mustChangePassword: boolean;
}

export interface Compliance {
  days: { day: string; programs: number; met: boolean }[];
  daysElapsed: number;
  daysMet: number;
  programsPublished: number;
  target: number;
}

export interface RadioEpisode {
  id: string;
  programId: string;
  title: string;
  broadcastDay: string;
  expiresOn: string;
  durationSeconds: number;
  status: EpisodeStatus;
  rejectReason: string | null;
  uploadedAt: string;
  deleteReason: 'expired' | 'partnership_ended' | 'rejected' | null;
}

/** Ce que la radio remplit pour un programme. `usualDays` : 1 = lundi … 7 = dimanche ; `usualTime` : 'HH:MM'. */
export interface ProgramDetails {
  name: string;
  description: string;
  theme: string | null;
  usualDays: number[];
  usualTime: string | null;
}

export interface RadioProgram extends Partial<ProgramDetails> {
  _id: string;
  name: string;
}

export interface ProgramTheme {
  slug: string;
  name: string;
}

export const EMPTY_PROGRAM: ProgramDetails = { name: '', description: '', theme: null, usualDays: [], usualTime: null };

/** Fiche complète d'un programme, même s'il a été créé avant les thèmes et les heures. */
export const programDetails = (program: RadioProgram): ProgramDetails => ({
  name: program.name,
  description: program.description ?? '',
  theme: program.theme ?? null,
  usualDays: program.usualDays ?? [],
  usualTime: program.usualTime ?? null,
});

export interface RadioDashboard {
  station: { id: string; name: string; logoUrl: string | null };
  pending: number;
  episodes: RadioEpisode[];
  compliance: Compliance;
}

export interface NewEpisode {
  programId?: string;
  newProgram?: ProgramDetails;
  title: string;
  description?: string;
  broadcastDay: string;
  durationSeconds: number;
  audioKey: string;
}

/** `code` : clé de traduction (radio.errors.*). `message` : texte du serveur, s'il est déjà en français. */
export class RadioError extends Error {
  constructor(public code: string, message = '') {
    super(message);
  }
}

export function loadSession(): RadioSession | null {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveSession(session: RadioSession | null) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

type AuthData = {
  accessToken: string;
  refreshToken: string;
  admin: { firstName: string; email: string; role: string; mustChangePassword: boolean };
};

const http = axios.create({ baseURL: API_BASE_URL, timeout: 60000 });

export async function login(email: string, password: string): Promise<RadioSession> {
  let auth: AuthData;
  try {
    auth = (await http.post('/admin/auth/login', { email, password })).data.data;
  } catch (error) {
    const status = (error as AxiosError).response?.status;
    if (status === 400 || status === 401) throw new RadioError('credentials');
    if (status === 423 || status === 429) throw new RadioError('locked');
    if (status === 403) throw new RadioError('disabled');
    throw new RadioError('network');
  }
  if (auth.admin.role !== 'radio_partner') throw new RadioError('notRadio');
  const session = {
    accessToken: auth.accessToken,
    refreshToken: auth.refreshToken,
    name: auth.admin.firstName,
    email: auth.admin.email,
    mustChangePassword: auth.admin.mustChangePassword,
  };
  saveSession(session);
  return session;
}

export async function logout() {
  const session = loadSession();
  saveSession(null);
  if (!session) return;
  await http.post('/admin/auth/logout', { refreshToken: session.refreshToken }).catch(() => undefined);
}

let refreshing: Promise<string> | null = null;

function refresh(): Promise<string> {
  refreshing ??= http
    .post('/admin/auth/refresh-token', { refreshToken: loadSession()?.refreshToken })
    .then((response) => {
      const { accessToken } = response.data.data as { accessToken: string };
      const session = loadSession();
      if (session) saveSession({ ...session, accessToken });
      return accessToken;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function call<T>(config: AxiosRequestConfig): Promise<T> {
  const send = (token?: string) => http.request({ ...config, headers: { ...config.headers, Authorization: `Bearer ${token}` } });
  try {
    try {
      return (await send(loadSession()?.accessToken)).data.data;
    } catch (error) {
      if ((error as AxiosError).response?.status !== 401) throw error;
      const token = await refresh().catch(() => {
        saveSession(null);
        throw new RadioError('expired');
      });
      return (await send(token)).data.data;
    }
  } catch (error) {
    if (error instanceof RadioError) throw error;
    const response = (error as AxiosError<{ message?: string }>).response;
    if (!response) throw new RadioError('network');
    if (response.status >= 502 && response.status <= 504) throw new RadioError('busy');
    throw new RadioError('server', response.data?.message);
  }
}

/** Le serveur ferme les sessions ouvertes au changement de mot de passe : on se reconnecte aussitôt. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<RadioSession> {
  await call({ method: 'POST', url: '/admin/auth/change-password', data: { currentPassword, newPassword } }).catch((error) => {
    throw error.code === 'server' ? new RadioError('currentPassword') : error;
  });
  const { email } = loadSession()!;
  saveSession(null); // si la reconnexion échoue, la radio repart de la page de connexion
  return login(email, newPassword);
}

export const getDashboard = (month: string) => call<RadioDashboard>({ url: '/radio/dashboard', params: { month } });
export const getPrograms = () => call<{ programs: RadioProgram[] }>({ url: '/radio/programs' }).then((d) => d.programs);

/** Sans la liste (serveur plus ancien), la fiche s'affiche simplement sans le choix du thème. */
export const getThemes = () =>
  call<{ themes: ProgramTheme[] }>({ url: '/radio/program-themes' })
    .then((d) => d.themes)
    .catch((error) => {
      if (error instanceof RadioError && error.code === 'expired') throw error;
      return [] as ProgramTheme[];
    });

/** Crée un programme, ou corrige celui dont on donne l'identifiant. */
export const saveProgram = (details: ProgramDetails, id?: string) =>
  call<{ program: RadioProgram }>({
    method: id ? 'PATCH' : 'POST',
    url: id ? `/radio/programs/${id}` : '/radio/programs',
    data: { ...details, name: details.name.trim(), description: details.description.trim() },
  }).then((d) => d.program);

/** Ce qui empêche d'envoyer ce logo (clé radio.logo.*), ou null. */
export const logoProblem = (file: { type: string; size: number }) =>
  !LOGO_TYPES.includes(file.type) ? 'type' : file.size > MAX_LOGO_BYTES ? 'size' : null;

/** Envoie le logo ; le serveur le met au bon format et rend son adresse. */
export const sendLogo = (file: File) =>
  call<{ station: { logoUrl: string } }>({
    method: 'POST',
    url: '/radio/logo',
    data: file,
    headers: { 'Content-Type': file.type },
  }).then((d) => d.station.logoUrl);

const isTemporary = (error: unknown) => error instanceof RadioError && (error.code === 'network' || error.code === 'busy');

/** Envoie l'enregistrement (voir lib/audioUpload.ts), puis enregistre l'émission. */
export async function sendEpisode(
  file: File,
  contentType: string,
  episode: Omit<NewEpisode, 'audioKey'>,
  onProgress: (percent: number) => void
) {
  const audioKey = await sendInParts(file, {
    open: () => call({ method: 'POST', url: '/radio/uploads', data: { contentType, sizeBytes: file.size } }),
    sendPart: (params, data, onLoaded) =>
      call({
        method: 'POST',
        url: '/radio/uploads/part',
        params,
        data,
        headers: { 'Content-Type': 'application/octet-stream' },
        timeout: 10 * 60 * 1000,
        onUploadProgress: (e) => onLoaded(e.loaded),
      }),
    finish: (data) => call({ method: 'POST', url: '/radio/uploads/finish', data }),
    canRetry: isTemporary,
    onProgress,
  });
  await call({ method: 'POST', url: '/radio/episodes', data: { ...episode, audioKey } });
}

/** Formats acceptés par le serveur ; certains navigateurs ne donnent pas le type, l'extension décide alors. */
export function audioType(file: { name: string; type: string }): string | null {
  if (['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/x-m4a'].includes(file.type)) return file.type;
  const extension = file.name.toLowerCase().split('.').pop() ?? '';
  return { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac' }[extension] ?? null;
}

// ---- Dates du Tchad (UTC+1 toute l'année), en texte 'AAAA-MM-JJ' ou 'AAAA-MM' ----

export const chadDay = (now = new Date()) => new Date(now.getTime() + 3600000).toISOString().slice(0, 10);

export function shiftDay(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function shiftMonth(month: string, n: number) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export function monthDays(month: string) {
  const [y, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
}

export const shortDay = (day?: string | null) => (day ? day.slice(0, 10).split('-').reverse().join('/') : '—');

export function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h) return `${h} h ${String(m).padStart(2, '0')}`;
  return m ? `${m} min${s ? ` ${String(s).padStart(2, '0')} s` : ''}` : `${s} s`;
}

import { api, ApiError } from '@/lib/api';

/** « Mon statut » : 24 heures, visible par tous les auditeurs (GET et POST /artist/stories). */
export type StoryKind = 'text' | 'photo' | 'vibe';

export interface Story {
  id: string;
  kind: StoryKind;
  text: string;
  color: number;
  photoUrl: string | null;
  short: { id: string; thumbnailUrl: string | null } | null;
  song: { id: string; title: string } | null;
  likesCount: number;
  /** Absent tant que le serveur ne compte pas les vues : l'œil ne s'affiche pas. */
  viewsCount?: number;
  createdAt: string;
  expiresAt: string;
}

export interface StoryViewers {
  count: number;
  viewers: { id: string; name: string; photo: string | null; liked: boolean; viewedAt: string }[];
}

export interface StoryOptions {
  perDay: number;
  textMax: number;
  vibes: { id: string; caption: string; thumbnailUrl: string | null }[];
  songs: { id: string; title: string }[];
}

export interface StoryDraft {
  kind: StoryKind;
  text: string;
  color: number;
  songId: string;
  shortId: string;
  photo: Blob | null;
}

/** Fond et couleur du texte, dans l'ordre connu du serveur et des applications. */
export const STORY_COLORS = [
  { background: '#ff0000', color: '#ffffff' },
  { background: '#00b793', color: '#0c0a0a' },
  { background: '#ffa800', color: '#0c0a0a' },
  { background: '#0c0a0a', color: '#ffffff' },
] as const;

export const emptyDraft: StoryDraft = { kind: 'text', text: '', color: 0, songId: '', shortId: '', photo: null };

export const canPublish = (d: StoryDraft) =>
  d.kind === 'text' ? d.text.trim() !== '' : d.kind === 'photo' ? d.photo !== null : d.shortId !== '';

/** Seulement ce qui sert à ce genre de statut : un choix fait dans un autre onglet ne part pas. */
export function storyForm(d: StoryDraft): FormData {
  const form = new FormData();
  form.append('kind', d.kind);
  if (d.text.trim()) form.append('text', d.text.trim());
  if (d.kind !== 'photo') form.append('color', String(d.color));
  if (d.kind === 'vibe') form.append('shortId', d.shortId);
  else if (d.songId) form.append('songId', d.songId);
  if (d.kind === 'photo' && d.photo) form.append('storyPhoto', d.photo, 'statut.jpg');
  return form;
}

export const hoursLeft = (expiresAt: string, now = Date.now()) =>
  Math.max(1, Math.ceil((new Date(expiresAt).getTime() - now) / 3_600_000));

export const fitWithin = (width: number, height: number, max = 1080) => {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

/** Photo réduite dans le navigateur avant l'envoi : 1080 points au plus. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const size = fitWithin(image.naturalWidth, image.naturalHeight);
    const canvas = Object.assign(document.createElement('canvas'), size);
    canvas.getContext('2d')!.drawImage(image, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (!blob) throw new Error('photo illisible');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** `null` : les statuts ne sont pas encore ouverts sur le serveur, la page ne les montre pas. */
export async function fetchStories(): Promise<Story[] | null> {
  try {
    return await api.getStories();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

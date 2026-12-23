/**
 * Envoi d'un album, chanson par chanson.
 *
 * L'entrée du serveur refuse tout envoi de plus de 200 Mo : un album entier en un seul paquet
 * s'arrêtait donc à 9 ou 10 chansons. Une par une, chacune reste légère, et une coupure de réseau
 * ne fait reprendre que la chanson en cours. Le serveur ignore une chanson déjà reçue.
 */
export const MAX_ALBUM_SONGS = 20;
/** Taille maximale d'une chanson sur le serveur. */
export const MAX_SONG_BYTES = 50 * 1024 * 1024;

const AUDIO_TYPES: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
};
export const AUDIO_ACCEPT = Object.keys(AUDIO_TYPES).map((ext) => `.${ext}`).join(',');

const extensionOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';
const keyOf = (file: File) => `${file.name.toLowerCase()}|${file.size}`;
const titleOf = (file: File) => songTitle(file).toLowerCase();

export const songTitle = (file: File) => file.name.replace(/\.[^/.]+$/, '').replace(/[<>]/g, '').trim().slice(0, 100);

/** Certains ordinateurs n'indiquent pas le format d'un fichier : on le lit dans son extension. */
const asAudio = (file: File): File | null => {
  const type = AUDIO_TYPES[extensionOf(file.name)];
  if (!type) return null;
  return file.type.startsWith('audio/') ? file : new File([file], file.name, { type, lastModified: file.lastModified });
};

export interface PickedSongs {
  songs: File[];
  /** Fichiers qui ne sont pas de l'audio accepté. */
  notAudio: string[];
  tooHeavy: string[];
  /** Même titre qu'une chanson déjà choisie. */
  sameTitle: string[];
  /** Nombre de chansons au-delà de la limite. */
  overLimit: number;
}

/** Ajoute [picked] à [current] ; [alreadyInAlbum] compte les chansons que l'album contient déjà. */
export function pickSongs(current: File[], picked: File[], alreadyInAlbum = 0): PickedSongs {
  const result: PickedSongs = { songs: [...current], notAudio: [], tooHeavy: [], sameTitle: [], overLimit: 0 };
  for (const original of picked) {
    const file = asAudio(original);
    if (!file) result.notAudio.push(original.name);
    else if (result.songs.some((song) => keyOf(song) === keyOf(file))) continue;
    else if (file.size > MAX_SONG_BYTES) result.tooHeavy.push(file.name);
    else if (result.songs.some((song) => titleOf(song) === titleOf(file))) result.sameTitle.push(file.name);
    else if (result.songs.length + alreadyInAlbum >= MAX_ALBUM_SONGS) result.overLimit += 1;
    else result.songs.push(file);
  }
  return result;
}

export const songsMetadata = (files: File[], explicit: boolean) =>
  JSON.stringify(files.map((file) => ({ title: songTitle(file), duration: 0, collaborators: [], explicit, lyrics: '' })));

/** Coupure de réseau, serveur occupé : la même chanson peut être renvoyée sans risque de doublon. */
const canRetry = (error: unknown) => {
  const status = (error as { status?: number })?.status ?? 0;
  return status === 0 || status >= 500;
};

export interface SendSongsOptions {
  /** Envoie une chanson ; [onPart] reçoit sa progression, de 0 à 1. */
  send: (file: File, onPart: (part: number) => void) => Promise<unknown>;
  onProgress?: (sent: number, part: number) => void;
  attempts?: number;
  wait?: (ms: number) => Promise<void>;
}

/** Envoie les chansons dans l'ordre. En cas d'échec, [remaining] contient celles qu'il reste à envoyer. */
export async function sendSongs(
  files: File[],
  { send, onProgress, attempts = 3, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }: SendSongsOptions
): Promise<{ remaining: File[]; error?: unknown }> {
  for (let i = 0; i < files.length; i += 1) {
    for (let attempt = 1; ; attempt += 1) {
      try {
        onProgress?.(i, 0);
        await send(files[i], (part) => onProgress?.(i, Math.min(1, part)));
        break;
      } catch (error) {
        if (attempt >= attempts || !canRetry(error)) return { remaining: files.slice(i), error };
        await wait(attempt * 2000);
      }
    }
  }
  onProgress?.(files.length, 0);
  return { remaining: [] };
}

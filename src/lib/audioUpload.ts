/**
 * Envoi d'un long fichier audio (émission de radio, podcast, sketch), morceau par morceau :
 * après une coupure, seul le morceau perdu est renvoyé.
 */
export interface OpenedUpload {
  audioKey: string;
  uploadId: string;
  partBytes: number;
}

export interface UploadSteps {
  open: () => Promise<OpenedUpload>;
  sendPart: (part: { audioKey: string; uploadId: string; part: number }, body: Blob, onLoaded: (bytes: number) => void) => Promise<{ etag: string }>;
  finish: (upload: { audioKey: string; uploadId: string; etags: string[] }) => Promise<unknown>;
  /** Coupure ou serveur occupé : on renvoie le même morceau. Une vraie erreur s'arrête tout de suite. */
  canRetry: (error: unknown) => boolean;
  onProgress: (percent: number) => void;
  wait?: (ms: number) => Promise<unknown>;
}

const RETRY_MS = [1000, 3000, 8000];
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Envoie le fichier et rend sa clé, à donner au serveur avec le titre de l'épisode. */
export async function sendInParts(file: Blob, { open, sendPart, finish, canRetry, onProgress, wait = pause }: UploadSteps): Promise<string> {
  const { audioKey, uploadId, partBytes } = await open();
  onProgress(0);
  const etags: string[] = [];
  for (let start = 0; start < file.size; start += partBytes) {
    const body = file.slice(start, start + partBytes);
    const onLoaded = (bytes: number) => onProgress(Math.min(99, Math.floor(((start + Math.min(bytes, body.size)) / file.size) * 100)));
    for (let attempt = 0; ; attempt += 1) {
      try {
        etags.push((await sendPart({ audioKey, uploadId, part: etags.length + 1 }, body, onLoaded)).etag);
        break;
      } catch (error) {
        if (attempt >= RETRY_MS.length || !canRetry(error)) throw error;
        await wait(RETRY_MS[attempt]);
      }
    }
  }
  await finish({ audioKey, uploadId, etags });
  return audioKey;
}

/** Durée du fichier en secondes, ou null s'il est illisible. */
export function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (seconds: number | null) => {
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) && audio.duration > 0 ? Math.max(1, Math.round(audio.duration)) : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}

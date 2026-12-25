/** Épisodes d'AsraPa Academy. Le 8 (billets de concert) attend que l'option existe. */
export const EPISODES = [1, 2, 3, 4, 5, 6, 7, 9, 10] as const;

const BASE = '/academy';

export interface AcademyVideo {
  url: string;
  /** Durée affichée, par exemple « 1:24 ». */
  length: string;
  megabytes: number;
}

export type AcademyVideos = Record<string, AcademyVideo>;

/** Lit videos.json, la même liste que l'application artiste. Une ligne abîmée est ignorée. */
export const parseVideos = (list: unknown): AcademyVideos => {
  const videos: AcademyVideos = {};
  if (!list || typeof list !== 'object') return videos;
  for (const [episode, details] of Object.entries(list)) {
    const { file, seconds, mb } = (details ?? {}) as Record<string, unknown>;
    if (typeof file !== 'string' || typeof seconds !== 'number' || typeof mb !== 'number') continue;
    videos[episode] = {
      url: `${BASE}/${file}`,
      length: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
      megabytes: mb,
    };
  }
  return videos;
};

/** Liste absente ou hors connexion : pas de vidéo, le texte se lit quand même. */
export const loadVideos = async (): Promise<AcademyVideos> => {
  try {
    const response = await fetch(`${BASE}/videos.json`);
    return response.ok ? parseVideos(await response.json()) : {};
  } catch {
    return {};
  }
};

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import videosJson from '../../public/academy/videos.json';
import en from '@/i18n/locales/en.json';
import fr from '@/i18n/locales/fr.json';
import { EPISODES, parseVideos } from './academy';

describe('AsraPa Academy', () => {
  it('chaque épisode a son texte dans les deux langues et son image', () => {
    for (const { academy } of [fr, en]) {
      const episodes: Record<string, { title: string; body: string[] }> = academy.episodes;
      expect(Object.keys(episodes)).toEqual(EPISODES.map((number) => `ep${number}`));
      for (const { title, body } of Object.values(episodes)) {
        expect(title).not.toBe('');
        expect(body.length).toBeGreaterThan(1);
      }
    }
    for (const number of EPISODES) {
      expect(existsSync(`src/assets/images/academy/ep${String(number).padStart(2, '0')}.jpg`)).toBe(true);
    }
  });

  it('chaque vidéo annoncée existe sur le site', () => {
    const videos = parseVideos(videosJson);
    expect(Object.keys(videos).length).toBe(Object.keys(videosJson).length);
    for (const { url } of Object.values(videos)) expect(existsSync(`public${url}`)).toBe(true);
  });

  it('ignore une ligne abîmée', () => {
    const list = { ep3: { file: 'ep03.mp4', seconds: 84, mb: 2.3 }, ep4: 'abîmé', ep5: null };
    expect(parseVideos(list)).toEqual({ ep3: { url: '/academy/ep03.mp4', length: '1:24', megabytes: 2.3 } });
    expect(parseVideos('<html>')).toEqual({});
  });
});

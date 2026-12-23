import { describe, expect, it } from 'vitest';
import { MAX_ALBUM_SONGS, pickSongs, sendSongs, songsMetadata } from './albumUpload';

const song = (name: string, type = 'audio/mpeg', bytes = 10) => new File([new Uint8Array(bytes)], name, { type });
const songs = (n: number, from = 1) => Array.from({ length: n }, (_, i) => song(`Piste ${i + from}.mp3`));
const wait = async () => {};

describe('choix des chansons', () => {
  it('garde 20 chansons, en plusieurs fois, et compte celles en trop', () => {
    const first = pickSongs([], songs(12));
    const second = pickSongs(first.songs, songs(10, 13));
    expect(second.songs).toHaveLength(MAX_ALBUM_SONGS);
    expect(second.overLimit).toBe(2);
    expect(pickSongs([], songs(5), 18).songs).toHaveLength(2);
  });

  it('accepte un fichier sans format indiqué et écarte le reste en le disant', () => {
    const result = pickSongs([], [song('Sahel.mp3', ''), song('photo.jpg', 'image/jpeg'), song('SAHEL.wav', 'audio/wav')]);
    expect(result.songs.map((s) => s.type)).toEqual(['audio/mpeg']);
    expect(result.notAudio).toEqual(['photo.jpg']);
    expect(result.sameTitle).toEqual(['SAHEL.wav']);
  });

  it('le même fichier choisi deux fois ne compte qu’une fois', () => {
    const [one] = songs(1);
    expect(pickSongs([one], [one])).toMatchObject({ songs: [one], sameTitle: [], overLimit: 0 });
  });

  it('écrit le titre sans l’extension', () => {
    expect(JSON.parse(songsMetadata([song('L’amour.v2.mp3')], true))[0]).toMatchObject({ title: 'L’amour.v2', explicit: true });
  });
});

describe('envoi des chansons', () => {
  it('envoie dans l’ordre et reprend seulement la chanson coupée', async () => {
    const files = songs(20);
    const sent: string[] = [];
    let cuts = 2;
    const result = await sendSongs(files, {
      wait,
      send: async (file) => {
        if (file.name === 'Piste 10.mp3' && cuts-- > 0) throw { status: 0 };
        sent.push(file.name);
      },
    });
    expect(result.remaining).toEqual([]);
    expect(sent).toEqual(files.map((f) => f.name));
  });

  it('réseau coupé longtemps : rend les chansons qu’il reste à envoyer', async () => {
    const files = songs(12);
    const result = await sendSongs(files, {
      wait,
      send: async (file) => {
        if (file === files[9]) throw { status: 0 };
      },
    });
    expect(result.remaining).toEqual(files.slice(9));
    expect(result.error).toEqual({ status: 0 });
  });

  it('un vrai refus du serveur n’est pas répété', async () => {
    let calls = 0;
    const result = await sendSongs(songs(2), { wait, send: async () => { calls += 1; throw { status: 400 }; } });
    expect(calls).toBe(1);
    expect(result.remaining).toHaveLength(2);
  });
});

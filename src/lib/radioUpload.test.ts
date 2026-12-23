import axios from 'axios';
import { expect, it, vi } from 'vitest';

it('radio : le fichier part par morceaux, puis l’émission est enregistrée', async () => {
  const adapter = vi.fn(async (config) => ({
    data: { data: config.url === '/radio/uploads' ? { audioKey: 'k', uploadId: 'u', partBytes: 4 } : { etag: 'e' } },
    status: 200, statusText: 'OK', headers: {}, config,
  }));
  axios.defaults.adapter = adapter;
  const { sendEpisode } = await import('./radio');
  const file = new File([new Uint8Array(6)], 'a.mp3', { type: 'audio/mpeg' });
  await sendEpisode(file, 'audio/mpeg', { programId: 'p', title: 'Matinale', broadcastDay: '2026-12-23', durationSeconds: 60 }, () => undefined);
  expect(adapter.mock.calls.map(([c]) => c.url)).toEqual(['/radio/uploads', '/radio/uploads/part', '/radio/uploads/part', '/radio/uploads/finish', '/radio/episodes']);
  expect(adapter.mock.calls[2][0].params).toEqual({ audioKey: 'k', uploadId: 'u', part: 2 });
  expect(JSON.parse(adapter.mock.calls[4][0].data)).toMatchObject({ title: 'Matinale', programId: 'p', audioKey: 'k' });
});

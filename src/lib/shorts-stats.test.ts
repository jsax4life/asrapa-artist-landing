import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '@/lib/api';
import { fetchShortsStats, splitTitles, type ShortsStats } from './shorts-stats';

afterEach(() => vi.restoreAllMocks());

describe('fetchShortsStats', () => {
  it('distingue « pas encore ouvert », « non compris » et une vraie panne', async () => {
    const call = vi.spyOn(api, 'getShortsStats');
    call.mockRejectedValueOnce(new ApiError('x', 404));
    expect(await fetchShortsStats()).toEqual({ state: 'soon' });
    call.mockRejectedValueOnce(new ApiError('x', 403));
    expect(await fetchShortsStats()).toEqual({ state: 'locked' });
    call.mockRejectedValueOnce(new ApiError('x', 500));
    await expect(fetchShortsStats()).rejects.toThrow();
    const stats = { titles: [] } as unknown as ShortsStats;
    call.mockResolvedValueOnce(stats);
    expect(await fetchShortsStats()).toEqual({ state: 'ready', stats });
  });
});

it('sépare les titres filmés de ceux qui n’ont pas encore de Short', () => {
  const row = (id: string, shorts: number) => ({ song: { id, title: id, duration: null, coverPhotoUrl: null }, shorts, creators: 0, views: 0, likes: 0, shares: 0, last7Days: 0 });
  const { withShorts, without } = splitTitles({ titles: [row('a', 3), row('b', 0)] } as unknown as ShortsStats);
  expect(withShorts.map((t) => t.song.id)).toEqual(['a']);
  expect(without.map((t) => t.song.id)).toEqual(['b']);
  expect(splitTitles(null)).toEqual({ withShorts: [], without: [] });
});

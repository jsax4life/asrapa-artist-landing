import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '@/lib/api';
import { changePercent, fetchCatalogSummary, fetchListenStats, type ListenStats } from './listen-stats';

afterEach(() => vi.restoreAllMocks());

describe('fetchListenStats', () => {
  it('distingue « pas encore en ligne », « non compris » et une vraie panne', async () => {
    const call = vi.spyOn(api, 'getListenStats');
    call.mockRejectedValueOnce(new ApiError('x', 404));
    expect(await fetchListenStats('7d')).toEqual({ state: 'soon' });
    call.mockRejectedValueOnce(new ApiError('x', 403));
    expect(await fetchListenStats('7d')).toEqual({ state: 'locked' });
    call.mockRejectedValueOnce(new ApiError('x', 500));
    await expect(fetchListenStats('7d')).rejects.toThrow();
    const stats = { period: '7d' } as ListenStats;
    call.mockResolvedValueOnce(stats);
    expect(await fetchListenStats('7d')).toEqual({ state: 'ready', stats });
  });
});

it('additionne les écoutes de toutes les pages de titres', async () => {
  const page = (streams: number, hasNextPage: boolean) =>
    ({ data: { songs: [{ streams }] }, pagination: { totalSongs: 2, hasNextPage } }) as never;
  vi.spyOn(api, 'getUploadedSongs').mockResolvedValueOnce(page(5, true)).mockResolvedValueOnce(page(7, false));
  expect(await fetchCatalogSummary()).toMatchObject({ songs: 2, listens: 12 });
});

it("n'invente pas d'évolution quand la période précédente est inconnue", () => {
  expect([changePercent(10, null), changePercent(10, 0), changePercent(15, 10)]).toEqual([null, null, 50]);
});

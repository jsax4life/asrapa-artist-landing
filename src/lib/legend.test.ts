import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, ApiError } from './api';
import { fetchMyLegend, progressOf, type LegendSong } from './legend';

const request = vi.spyOn(apiClient, 'request');
afterEach(() => request.mockReset());

describe('Mes distinctions', () => {
  it('reste cachée tant que le serveur ne l’a pas ouverte, mais montre les vraies erreurs', async () => {
    request.mockRejectedValue(new ApiError('Introuvable', 404));
    expect(await fetchMyLegend()).toBeNull();
    request.mockRejectedValue(new ApiError('Erreur réseau.', 0));
    await expect(fetchMyLegend()).rejects.toThrow('Erreur réseau.');
  });

  it('mesure le chemin vers le niveau suivant sans dépasser 100 %', () => {
    const song = (qualified: number, threshold?: number) =>
      ({ qualified, next: threshold === undefined ? null : { level: 'gold', threshold } }) as LegendSong;
    expect(progressOf(song(0, 250))).toBe(0);
    expect(progressOf(song(249, 250))).toBe(99);
    expect(progressOf(song(300, 250))).toBe(100);
    expect(progressOf(song(5000))).toBe(100);
  });
});

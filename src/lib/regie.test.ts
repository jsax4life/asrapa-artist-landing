import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, ApiError } from './api';
import { bookableMonths, fetchMyRegie, fetchPublicPacks, monthName, stepsDone } from './regie';

const request = vi.spyOn(apiClient, 'request');
afterEach(() => request.mockReset());

describe('AsraPa Régie', () => {
  it('reste cachée tant que le serveur ne l’a pas ouverte, mais montre les vraies erreurs', async () => {
    request.mockRejectedValue(new ApiError('Introuvable', 404));
    expect(await fetchMyRegie()).toBeNull();
    expect(await fetchPublicPacks()).toBeNull();
    request.mockRejectedValue(new ApiError('Erreur réseau.', 0));
    await expect(fetchMyRegie()).rejects.toThrow('Erreur réseau.');
  });

  it('propose les mois à partir du mois prochain, à l’heure du Tchad', () => {
    expect(bookableMonths(2, new Date('2026-12-31T22:30:00Z'))).toEqual(['2027-01', '2027-02']);
    expect(bookableMonths(1, new Date('2026-12-31T23:30:00Z'))).toEqual(['2027-02']);
    expect(monthName('2027-01', 'fr')).toBe('janvier 2027');
  });

  it('suit les 5 étapes, et aucune pour une campagne annulée', () => {
    expect([stepsDone('requested'), stepsDone('ended'), stepsDone('cancelled')]).toEqual([1, 5, 0]);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, ApiError } from './api';
import { fetchMyShop, shareOf, submitProduct, type ArtistProduct } from './shop';

const request = vi.spyOn(apiClient, 'request');
afterEach(() => request.mockReset());

describe('Ma boutique', () => {
  it('reste cachée tant que le serveur ne l’a pas ouverte, mais montre les vraies erreurs', async () => {
    request.mockRejectedValue(new ApiError('Introuvable', 404));
    expect(await fetchMyShop()).toBeNull();
    request.mockRejectedValue(new ApiError('Erreur réseau.', 0));
    await expect(fetchMyShop()).rejects.toThrow('Erreur réseau.');
  });

  it('calcule la part de l’artiste comme le serveur', () => {
    expect(shareOf(7000, 0.25)).toBe(5250);
    expect(shareOf(501, 0.25)).toBe(376);
  });

  it('un produit refusé redevient un brouillon avant de repartir', async () => {
    request.mockResolvedValue({ data: { data: { product: {} } } });
    await submitProduct({ _id: 'p1', status: 'rejected' } as ArtistProduct);
    await submitProduct({ _id: 'p2', status: 'draft' } as ArtistProduct);
    expect(request.mock.calls.map(([c]) => `${c.method} ${c.url}`)).toEqual([
      'PATCH /artist/shop/products/p1',
      'POST /artist/shop/products/p1/submit',
      'POST /artist/shop/products/p2/submit',
    ]);
  });
});

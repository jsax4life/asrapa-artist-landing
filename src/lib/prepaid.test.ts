import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, ApiError } from './api';
import { cleanCode, fetchCardAccount, payPlan } from './prepaid';

const request = vi.spyOn(apiClient, 'request');
afterEach(() => request.mockReset());

describe('carte AsraPa prépayée', () => {
  it('reste cachée tant que le serveur ne l’a pas ouverte, mais montre les vraies erreurs', async () => {
    request.mockRejectedValue(new ApiError('Introuvable', 404));
    expect(await fetchCardAccount()).toBeNull();
    request.mockRejectedValue(new ApiError('Erreur réseau.', 0));
    await expect(fetchCardAccount()).rejects.toThrow('Erreur réseau.');
  });

  it('envoie le même identifiant quand un paiement est répété', async () => {
    request.mockResolvedValue({ data: { data: {} } });
    const plan = { productType: 'artist_plan', plan: 'ep', label: 'Forfait EP', price: 15000 };
    await payPlan(plan, '', 'demande-1');
    await payPlan(plan, '', 'demande-1');
    expect(request.mock.calls.map(([c]) => c.headers)).toEqual([{ 'Idempotency-Key': 'demande-1' }, { 'Idempotency-Key': 'demande-1' }]);
    expect(request.mock.calls[0][0].data).toEqual({ productType: 'artist_plan', plan: 'ep' });
  });

  it('accepte un code tapé avec des tirets et des minuscules', () => {
    expect(cleanCode('7k3m-q9td-2xwp-hb4r')).toBe('7K3MQ9TD2XWPHB4R');
    expect(cleanCode('7K3M-Q9TD')).toBeNull();
  });
});

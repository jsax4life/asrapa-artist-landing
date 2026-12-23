import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, ApiError } from './api';
import { audioProblem, errorText, fetchStudio, paymentErrorKey, sendEpisode } from './podcasts';

const request = vi.spyOn(apiClient, 'request');
afterEach(() => request.mockReset());

describe('espace podcasts et sketchs', () => {
  it('annonce « bientôt » tant que le module est éteint sur le serveur, mais montre les vraies erreurs', async () => {
    request.mockRejectedValue(new ApiError('Podcasts non disponibles.', 404));
    expect(await fetchStudio()).toEqual({ state: 'soon' });
    request.mockRejectedValue(new ApiError('Erreur réseau.', 0));
    await expect(fetchStudio()).rejects.toThrow('Erreur réseau.');
  });

  it('envoie le fichier, puis l’épisode avec sa durée', async () => {
    request.mockImplementation(async ({ url }) => {
      const data = url?.endsWith('/uploads') ? { audioKey: 'k', uploadId: 'u', partBytes: 4 } : { etag: 'e' };
      return { data: { data } };
    });
    const file = new File([new Uint8Array(6)], 'a.mp3', { type: 'audio/mpeg' });
    await sendEpisode('s1', { file, type: 'audio/mpeg', seconds: 90 }, { title: 'Un', description: '' }, () => undefined);
    expect(request.mock.calls.map(([c]) => c.url)).toEqual([
      '/artist/podcasts/uploads', '/artist/podcasts/uploads/part', '/artist/podcasts/uploads/part', '/artist/podcasts/uploads/finish', '/artist/podcasts/s1/episodes',
    ]);
    expect(request.mock.calls[4][0].data).toEqual({ title: 'Un', description: '', durationSeconds: 90, audioKey: 'k' });
  });

  it('refuse un fichier qui n’est pas accepté ou trop lourd', () => {
    expect(audioProblem({ name: 'a.wav', type: 'audio/wav', size: 10 }, 150)).toBe('fileType');
    expect(audioProblem({ name: 'a.mp3', type: 'audio/mpeg', size: 151 * 1024 * 1024 }, 150)).toBe('fileSize');
    expect(audioProblem({ name: 'a.mp3', type: 'audio/mpeg', size: 10 }, 150)).toBeNull();
  });

  it('montre le texte du serveur, sauf quand il est occupé', () => {
    const texts = { busy: 'occupé', other: 'autre' };
    expect(errorText(new ApiError('Émission introuvable.', 404), texts)).toBe('Émission introuvable.');
    expect(errorText(new ApiError('HTTP error! status: 502', 502), texts)).toBe('occupé');
    expect(errorText(new Error('x'), texts)).toBe('autre');
  });

  it('explique une erreur de paiement sans texte technique', () => {
    const key = (status: number) => paymentErrorKey(new ApiError('x', status));
    expect([400, 409, 429, 0, 502, 503, 504].map(key)).toEqual(['invalid', 'changed', 'tooMany', 'network', 'failed', 'failed', 'failed']);
    expect(paymentErrorKey(new Error('x'))).toBe('failed');
  });
});

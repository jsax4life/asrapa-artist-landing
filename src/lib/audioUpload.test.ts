import { describe, expect, it, vi } from 'vitest';
import { sendInParts, type UploadSteps } from './audioUpload';

const file = new Blob([new Uint8Array(25)]);
const steps = (over: Partial<UploadSteps> = {}): UploadSteps => ({
  open: async () => ({ audioKey: 'cle', uploadId: 'envoi', partBytes: 10 }),
  sendPart: vi.fn(async ({ part }) => ({ etag: `e${part}` })),
  finish: vi.fn(async () => undefined),
  canRetry: (error) => (error as Error).message === 'coupure',
  onProgress: vi.fn(),
  wait: async () => undefined,
  ...over,
});

describe('envoi par morceaux', () => {
  it('envoie tous les morceaux dans l’ordre, puis termine', async () => {
    const s = steps();
    expect(await sendInParts(file, s)).toBe('cle');
    expect(vi.mocked(s.sendPart).mock.calls.map(([q, body]) => [q.part, body.size])).toEqual([[1, 10], [2, 10], [3, 5]]);
    expect(s.finish).toHaveBeenCalledWith({ audioKey: 'cle', uploadId: 'envoi', etags: ['e1', 'e2', 'e3'] });
  });

  it('après une coupure, ne renvoie que le morceau perdu', async () => {
    let cuts = 2;
    const sendPart = vi.fn(async ({ part }: { part: number }) => {
      if (part === 2 && cuts-- > 0) throw new Error('coupure');
      return { etag: `e${part}` };
    });
    await sendInParts(file, steps({ sendPart }));
    expect(sendPart.mock.calls.map(([q]) => q.part)).toEqual([1, 2, 2, 2, 3]);
  });

  it('abandonne après trois nouvelles tentatives, et tout de suite sur une vraie erreur', async () => {
    const cut = vi.fn(async () => { throw new Error('coupure'); });
    await expect(sendInParts(file, steps({ sendPart: cut }))).rejects.toThrow('coupure');
    expect(cut).toHaveBeenCalledTimes(4);
    const refused = vi.fn(async () => { throw new Error('refus'); });
    const s = steps({ sendPart: refused });
    await expect(sendInParts(file, s)).rejects.toThrow('refus');
    expect(refused).toHaveBeenCalledTimes(1);
    expect(s.finish).not.toHaveBeenCalled();
  });
});

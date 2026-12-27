import { describe, expect, it } from 'vitest';
import { canPublish, emptyDraft, fitWithin, hoursLeft, storyForm } from './stories';

const photo = new Blob(['x'], { type: 'image/jpeg' });

describe('Mon statut', () => {
  it('ne publie que ce qui est complet', () => {
    expect(canPublish(emptyDraft)).toBe(false);
    expect(canPublish({ ...emptyDraft, text: '  ' })).toBe(false);
    expect(canPublish({ ...emptyDraft, text: 'Concert samedi' })).toBe(true);
    expect(canPublish({ ...emptyDraft, kind: 'photo', text: 'x' })).toBe(false);
    expect(canPublish({ ...emptyDraft, kind: 'photo', photo })).toBe(true);
    expect(canPublish({ ...emptyDraft, kind: 'vibe' })).toBe(false);
    expect(canPublish({ ...emptyDraft, kind: 'vibe', shortId: 'v' })).toBe(true);
  });

  it('n’envoie pas les choix d’un autre onglet', () => {
    const all = { text: ' Bonjour ', color: 2, songId: 's', shortId: 'v', photo };
    expect([...storyForm({ ...all, kind: 'text' }).keys()]).toEqual(['kind', 'text', 'color', 'songId']);
    expect([...storyForm({ ...all, kind: 'photo' }).keys()]).toEqual(['kind', 'text', 'songId', 'storyPhoto']);
    expect([...storyForm({ ...all, kind: 'vibe' }).keys()]).toEqual(['kind', 'text', 'color', 'shortId']);
    expect(storyForm({ ...all, kind: 'text' }).get('text')).toBe('Bonjour');
  });

  it('réduit la photo sans la déformer ni l’agrandir', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1080, height: 810 });
    expect(fitWithin(600, 800)).toEqual({ width: 600, height: 800 });
  });

  it('heures restantes', () => {
    const now = Date.parse('2026-12-26T12:00:00Z');
    expect(hoursLeft('2026-12-27T11:30:00Z', now)).toBe(24);
    expect(hoursLeft('2026-12-26T12:05:00Z', now)).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { audioType, chadDay, formatDuration, logoProblem, monthDays, shiftDay, shiftMonth, shortDay } from './radio';

describe('espace radio', () => {
  it('compte les jours au Tchad (UTC+1)', () => {
    expect(chadDay(new Date('2026-12-21T23:30:00Z'))).toBe('2026-12-22');
    expect(chadDay(new Date('2026-12-21T22:30:00Z'))).toBe('2026-12-21');
  });

  it('passe les mois et les années', () => {
    expect(shiftDay('2027-01-05', -30)).toBe('2026-12-06');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(monthDays('2028-02')).toHaveLength(29);
  });

  it('reconnaît les fichiers audio, même sans type', () => {
    expect(audioType({ name: 'a.mp3', type: 'audio/mpeg' })).toBe('audio/mpeg');
    expect(audioType({ name: 'Émission.M4A', type: '' })).toBe('audio/mp4');
    expect(audioType({ name: 'photo.jpg', type: 'image/jpeg' })).toBeNull();
  });

  it('refuse un logo qui n’est pas une image ou trop lourd', () => {
    expect(logoProblem({ type: 'image/png', size: 200_000 })).toBeNull();
    expect(logoProblem({ type: 'image/svg+xml', size: 2_000 })).toBe('type');
    expect(logoProblem({ type: 'image/jpeg', size: 6 * 1024 * 1024 })).toBe('size');
  });

  it('écrit les dates et les durées', () => {
    expect(shortDay('2026-12-22T10:00:00Z')).toBe('22/12/2026');
    expect(shortDay(null)).toBe('—');
    expect(formatDuration(3900)).toBe('1 h 05');
    expect(formatDuration(185)).toBe('3 min 05 s');
  });
});

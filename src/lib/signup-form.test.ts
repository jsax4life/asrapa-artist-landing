import { describe, expect, it } from 'vitest';
import fr from '@/i18n/locales/fr.json';
import en from '@/i18n/locales/en.json';
import cities from '@/lib/citiesByCountry.json';
import { signupProblems, type SignupFields } from './signup-form';

const ok: SignupFields = {
  fullName: 'Artiste Essai', stageName: 'Essai', email: 'essai@exemple.test', password: 'Essai!2026', confirmPassword: 'Essai!2026',
  country: 'Tchad', city: 'Moundou', whatsappDialCode: '+235', whatsappLocalNumber: '90 00 00 00',
  artistType: 'independent', labelName: '', labelManagerContact: '', agreeToTerms: true,
};
const empty: SignupFields = {
  fullName: '', stageName: '', email: '', password: '', confirmPassword: '', country: '', city: '',
  whatsappDialCode: '', whatsappLocalNumber: '', artistType: 'independent', labelName: '', labelManagerContact: '', agreeToTerms: false,
};
const read = (source: unknown, key: string) => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], source);

describe('inscription artiste', () => {
  it('formulaire complet : rien à corriger', () => expect(signupProblems(ok)).toEqual({}));

  it('formulaire vide : tout ce qui manque est signalé en une fois', () => {
    expect(Object.keys(signupProblems(empty)).sort()).toEqual(
      ['agreeToTerms', 'confirmPassword', 'country', 'email', 'fullName', 'password', 'stageName', 'whatsappLocalNumber'].sort());
  });

  it('la ville est demandée pour tous les pays', () => {
    for (const country of ['Tchad', 'France', 'Cameroun', 'Canada']) {
      expect(Object.keys(signupProblems({ ...ok, country, city: '  ' }))).toEqual(['city']);
      expect(signupProblems({ ...ok, country, city: 'Ma ville' })).toEqual({});
    }
  });

  it('les grandes villes sont dans la liste, sans doublon', () => {
    const list = cities as Record<string, string[]>;
    for (const [country, city] of [['Tchad', 'Moundou'], ['France', 'Paris'], ['France', 'Lyon'], ['Canada', 'Montréal'], ['Belgique', 'Bruxelles'], ['Nigeria', 'Lagos'], ['Cameroun', 'Yaoundé']]) {
      expect(list[country], `${city} (${country})`).toContain(city);
    }
    for (const country of Object.keys(list)) expect(new Set(list[country]).size, country).toBe(list[country].length);
  });

  it('artiste labellisé : le label et son contact', () => {
    expect(Object.keys(signupProblems({ ...ok, artistType: 'labelled' })).sort()).toEqual(['labelManagerContact', 'labelName']);
  });

  it('chaque message existe en français et en anglais', () => {
    const keys = [
      ...Object.values(signupProblems({ ...empty, country: 'Tchad', artistType: 'labelled' })),
      ...Object.values(signupProblems({ ...empty, email: 'x', password: 'a', confirmPassword: 'b', whatsappLocalNumber: 'abc' })),
      ...Object.values(signupProblems({ ...ok, whatsappDialCode: '' })),
      'signup.errors.fixMarked_one', 'signup.errors.fixMarked_other', 'signup.form.checking',
    ];
    for (const key of keys) for (const texts of [fr, en]) expect(read(texts, key), key).toBeTypeOf('string');
  });
});

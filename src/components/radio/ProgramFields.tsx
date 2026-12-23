import { useTranslation } from 'react-i18next';
import { ProgramDetails, ProgramTheme } from '@/lib/radio';
import { Field, inputClass } from './shared';

interface Props {
  value: ProgramDetails;
  onChange: (value: ProgramDetails) => void;
  themes: ProgramTheme[];
  disabled: boolean;
}

/** Fiche d'un programme : la même à la création et à la modification. */
export default function ProgramFields({ value, onChange, themes, disabled }: Props) {
  const { t } = useTranslation();
  const set = (change: Partial<ProgramDetails>) => onChange({ ...value, ...change });

  return (
    <>
      <Field label={t('radio.program.name')}>
        <input required minLength={2} maxLength={120} value={value.name} disabled={disabled} onChange={(e) => set({ name: e.target.value })} className={inputClass} />
      </Field>
      <Field label={t('radio.program.description')}>
        <input maxLength={1000} value={value.description} disabled={disabled} onChange={(e) => set({ description: e.target.value })} className={inputClass} />
      </Field>
      {themes.length > 0 && (
        <Field label={t('radio.program.theme')}>
          <select value={value.theme ?? ''} disabled={disabled} onChange={(e) => set({ theme: e.target.value || null })} className={inputClass}>
            <option value="">{t('radio.program.noTheme')}</option>
            {themes.map((theme) => (
              <option key={theme.slug} value={theme.slug}>
                {t(`radio.themes.${theme.slug}`, { defaultValue: theme.name })}
              </option>
            ))}
          </select>
          <span className="text-sm font-normal text-text-2">{t('radio.program.themeHelp')}</span>
        </Field>
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[0.9375rem] font-medium">{t('radio.program.days')}</legend>
        <div className="flex flex-wrap gap-2">
          {(t('radio.form.days', { returnObjects: true }) as string[]).map((label, i) => {
            const day = i + 1;
            const on = value.usualDays.includes(day);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                disabled={disabled}
                onClick={() => set({ usualDays: on ? value.usualDays.filter((d) => d !== day) : [...value.usualDays, day].sort() })}
                className={`min-h-11 rounded-full border-2 px-4 text-[0.9375rem] ${on ? 'border-primary bg-primary/15' : 'border-[#3A3A3A] text-text-2'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Field label={t('radio.program.time')}>
        <input
          type="time"
          value={value.usualTime ?? ''}
          disabled={disabled}
          onChange={(e) => set({ usualTime: e.target.value || null })}
          className={`${inputClass} max-w-[180px] [color-scheme:dark]`}
        />
        <span className="text-sm font-normal text-text-2">{t('radio.program.timeHelp')}</span>
      </Field>
    </>
  );
}

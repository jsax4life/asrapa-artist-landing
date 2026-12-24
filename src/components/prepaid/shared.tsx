import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorText, Field, inputClass } from '@/components/radio/shared';
import { btnRedSmall } from '@/components/site/styles';
import logo from '@/assets/images/asrapa-logo-white.png';
import { errorText } from '@/lib/podcasts';
import type { PrepaidCard } from '@/lib/prepaid';

export function useAmount() {
  const { i18n } = useTranslation();
  return (value: number) => `${value.toLocaleString(i18n.language === 'en' ? 'en-US' : 'fr-FR')} FCFA`;
}

/** La carte artiste : bandeau rouge à gauche. Sans carte, la demande est en examen : pointillés. */
export function CardFace({ name, card }: { name: string; card?: PrepaidCard }) {
  const { t } = useTranslation();
  const amount = useAmount();
  return (
    <div
      className={`flex aspect-[350/221] w-full max-w-[420px] flex-col justify-between overflow-hidden rounded-3xl p-5 sm:p-6 ${
        card
          ? 'border border-white/10 bg-origin-border bg-[linear-gradient(90deg,#FF0000_0,#FF0000_6px,transparent_6px),radial-gradient(110%_90%_at_0%_100%,rgba(255,0,0,.3)_0%,rgba(255,0,0,0)_55%),linear-gradient(#0E0B0B,#0E0B0B)]'
          : 'border-2 border-dashed border-white/25 bg-[#0B0909]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <img src={logo} alt="AsraPa" className="h-7" />
        <span className="rounded-full bg-[#CC0000] px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-white">{t('prepaid.tag')}</span>
      </div>
      {card ? (
        <div>
          <span className="text-xs text-[#C4C4C4]">{t('prepaid.balance')}</span>
          <p className="text-3xl font-black tabular-nums text-white">{amount(card.balance)}</p>
        </div>
      ) : (
        <p className="text-xl font-bold text-white">{t('prepaid.waiting.title')}</p>
      )}
      <div>
        <p className="whitespace-nowrap font-mono text-sm tracking-wider text-[#E0E0E0]">{card?.maskedNumber ?? 'AP •••• •••• •••• ••••'}</p>
        <p className="truncate text-xs text-[#C4C4C4]">{name}</p>
      </div>
    </div>
  );
}

export const Note = ({ children }: { children: ReactNode }) => (
  <p className="whitespace-pre-line border-l-[3px] border-primary bg-white/5 px-3.5 py-3 text-sm leading-relaxed text-[#E0E0E0]">{children}</p>
);

export function TextField({ label, onValue, digits, ...props }: { label: string; onValue: (value: string) => void; digits?: number } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label}>
      <input
        required
        autoComplete="off"
        {...(digits && { inputMode: 'numeric', maxLength: digits })}
        {...props}
        onChange={(e) => onValue(digits ? e.target.value.replace(/\D/g, '') : e.target.value)}
        className={inputClass}
      />
    </Field>
  );
}

/** Un formulaire qui n'envoie qu'une fois à la fois et montre le refus du serveur. */
export function ActionForm({ label, onSubmit, children }: { label: string; onSubmit: () => Promise<unknown>; children?: ReactNode }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onSubmit();
    } catch (err) {
      setError(errorText(err, { busy: t('prepaid.errors.busy'), other: err instanceof Error ? err.message : t('prepaid.errors.busy') }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col items-start gap-4 [&>label]:w-full">
      {children}
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={`${btnRedSmall} disabled:opacity-50`}>{busy ? t('prepaid.sending') : label}</button>
    </form>
  );
}

/** Choix en pastilles ou en lignes avec leur prix. */
export function Choices<T extends string>({ label, values, selected, onSelect }: { label: string; values: { id: T; name: string; detail?: string }[]; selected: T; onSelect: (id: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full flex-wrap gap-2.5">
      {values.map(({ id, name, detail }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={id === selected}
          onClick={() => onSelect(id)}
          className={`flex min-h-12 items-center justify-between gap-4 rounded-2xl border-2 px-4 font-bold text-white ${detail ? 'w-full' : ''} ${id === selected ? 'border-primary bg-primary/15' : 'border-white/15 bg-white/5 hover:border-white/50'}`}
        >
          {name}
          {detail && <span className="tabular-nums">{detail}</span>}
        </button>
      ))}
    </div>
  );
}

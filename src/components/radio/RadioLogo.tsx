import { ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { btnOutlineSmall, btnRedSmall, card } from '@/components/site/styles';
import { logoProblem, sendLogo } from '@/lib/radio';
import { ErrorText, isExpired, useRadioError } from './shared';

/** Le logo de la radio, tel que les auditeurs le voient dans l'application, et le bouton pour le changer. */
export default function RadioLogo({ name, logoUrl, onExpired }: { name: string; logoUrl: string | null; onExpired: () => void }) {
  const { t } = useTranslation();
  const errorText = useRadioError();
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(logoUrl);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  // Une adresse qui n'est pas une image (site de la radio, lien coupé) compte comme « pas de logo ».
  const [broken, setBroken] = useState(false);
  const shown = url && !broken;

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // choisir deux fois le même fichier doit marcher
    if (!file) return;
    setDone(false);
    const problem = logoProblem(file);
    if (problem) return setError(t(`radio.logo.${problem}`));
    setError('');
    setBusy(true);
    try {
      setUrl(await sendLogo(file));
      setBroken(false);
      setDone(true);
    } catch (err) {
      if (isExpired(err)) return onExpired();
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${card} flex flex-col gap-4 p-5 sm:flex-row sm:items-center`}>
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-surface-2">
        {shown ? (
          <img src={url} alt={t('radio.logo.alt', { name })} className="size-full object-cover" onError={() => setBroken(true)} />
        ) : (
          <span className="px-2 text-center text-sm text-text-2">{t('radio.logo.none')}</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="font-bold">{t('radio.logo.title')}</h2>
        <p className="text-[0.9375rem] text-text-2">{t('radio.logo.help')}</p>
        <ErrorText>{error}</ErrorText>
        {done && (
          <p role="status" className="text-[0.9375rem] text-[#8FD6AE]">
            {t('radio.logo.done')}
          </p>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFile} aria-label={t('radio.logo.title')} />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className={`${shown ? btnOutlineSmall : btnRedSmall} shrink-0 disabled:opacity-50`}
      >
        {t(busy ? 'radio.logo.busy' : shown ? 'radio.logo.change' : 'radio.logo.add')}
      </button>
    </section>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { ErrorText, Field, inputClass } from '@/components/radio/shared';
import { WHATSAPP_URL } from '@/config/app';
import { fetchPayMethods, payEpisode, paymentErrorKey, refreshPayment, type Episode, type PodcastOptions } from '@/lib/podcasts';

const CHECK_EVERY_MS = 8000;
const MAX_CHECKS = 20;

/** Payer un épisode accepté, qui paraît dès que l'argent est reçu : par mobile money, avec l'accord du créateur sur son téléphone. */
export default function EpisodePayment({ episode, options, onChanged }: { episode: Episode; options: PodcastOptions['payment']; onChanged: () => Promise<unknown> }) {
  const { t, i18n } = useTranslation();
  const { status } = episode.payment;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [method, setMethod] = useState('');
  const [phone, setPhone] = useState('');
  const methods = useQuery({ queryKey: ['podcasts', 'pay-methods'], queryFn: fetchPayMethods, enabled: open, retry: 1 });
  const price = `${options.price.toLocaleString(i18n.language === 'en' ? 'en-US' : 'fr-FR')} FCFA`;
  const chosen = methods.data?.find((m) => m.id === (method || methods.data[0]?.id));

  const check = async () => {
    const { status: now } = await refreshPayment(episode.id);
    if (now === 'processing') return;
    if (now === 'received') toast.success(t('podcasts.payment.receivedToast'));
    else setError(t('podcasts.payment.notDone'));
    await onChanged();
  };
  const latest = useRef(check);
  latest.current = check;

  // Le créateur valide sur son téléphone : la page suit toute seule pendant quelques minutes, puis il reste le bouton.
  useEffect(() => {
    if (status !== 'processing') return;
    let left = MAX_CHECKS;
    const timer = setInterval(() => {
      left -= 1;
      if (left < 0) return clearInterval(timer);
      if (!document.hidden) void latest.current().catch(() => undefined);
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [status]);

  const act = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(t(`podcasts.payment.errors.${paymentErrorKey(e)}`));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || !chosen) return;
    // Même après une erreur, la demande a pu partir : l'état de l'épisode est relu.
    void act(async () => {
      try {
        await payEpisode(episode.id, { method: chosen.id, phoneNumber: phone });
        setOpen(false);
      } finally {
        await onChanged();
      }
    });
  };

  if (status === 'received') return <p className="text-sm text-[#8FD6AE]">{t('podcasts.payment.received', { price })}</p>;

  if (status === 'processing') {
    return (
      <div className="flex flex-col items-start gap-2.5">
        <p role="status" className="text-sm leading-relaxed text-[#E0E0E0]">{t('podcasts.payment.processing', { price })}</p>
        <button type="button" disabled={busy} onClick={() => void act(check)} className={`${btnOutlineSmall} disabled:opacity-50`}>
          {t(busy ? 'podcasts.payment.checking' : 'podcasts.payment.check')}
        </button>
        <ErrorText>{error}</ErrorText>
      </div>
    );
  }

  if (!options.available) {
    return (
      <p className="text-sm leading-relaxed text-[#E0E0E0]">
        {t('podcasts.payment.closed', { price })}{' '}
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-white underline">{t('podcasts.payment.contact')}</a>
      </p>
    );
  }

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-2.5">
        <ErrorText>{error}</ErrorText>
        <button type="button" onClick={() => setOpen(true)} className={btnRedSmall}>{t('podcasts.payment.pay', { price })}</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-line p-4">
      <b className="text-white">{t('podcasts.payment.heading', { price })}</b>
      {!methods.data ? (
        <p className="text-sm text-[#C4C4C4]">{t(methods.isError ? 'podcasts.payment.methodsFailed' : 'podcasts.loading.title')}</p>
      ) : methods.data.length === 0 ? (
        <p className="text-sm text-[#C4C4C4]">{t('podcasts.payment.noMethod')}</p>
      ) : (
        <>
          <Field label={t('podcasts.payment.method')}>
            <select value={chosen?.id} disabled={busy} onChange={(e) => setMethod(e.target.value)} className={inputClass}>
              {methods.data.map((m) => <option key={m.id} value={m.id}>{m.name} (+{m.phoneCountryCode})</option>)}
            </select>
          </Field>
          <Field label={t('podcasts.payment.phone')}>
            <input required type="tel" autoComplete="tel" maxLength={20} value={phone} disabled={busy} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            <span className="text-sm font-normal text-[#C4C4C4]">{t('podcasts.payment.phoneHelp')}</span>
          </Field>
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy || !chosen} className={`${btnRedSmall} disabled:opacity-50`}>{t(busy ? 'podcasts.payment.sending' : 'podcasts.payment.confirm')}</button>
        <button type="button" disabled={busy} onClick={() => setOpen(false)} className={btnOutlineSmall}>{t('podcasts.cancel')}</button>
      </div>
    </form>
  );
}

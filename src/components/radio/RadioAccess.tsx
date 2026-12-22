import { FormEvent, ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { WHATSAPP_URL } from '@/config/app';
import { btnRed, card } from '@/components/site/styles';
import { changePassword, loadSession, login, RadioSession } from '@/lib/radio';
import { ErrorText, Field, inputClass, useRadioError } from './shared';

function Panel({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className={`${card} w-full max-w-md p-6 md:p-8`}>
        <h1 className="font-display text-3xl font-extrabold">{title}</h1>
        <p className="mt-2 text-text-2">{intro}</p>
        {children}
      </div>
    </div>
  );
}

/** Lance l'envoi d'un formulaire et garde l'erreur à afficher. */
function useSubmit(onDone: (session: RadioSession) => void) {
  const errorText = useRadioError();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (action: () => Promise<RadioSession>) => {
    setBusy(true);
    setError('');
    try {
      onDone(await action());
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return { error, setError, busy, submit };
}

export function RadioSignIn({ onDone }: { onDone: (session: RadioSession) => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { error, busy, submit } = useSubmit(onDone);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!busy) void submit(() => login(email.trim(), password));
  };

  return (
    <Panel title={t('radio.signIn.title')} intro={t('radio.signIn.intro')}>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Field label={t('radio.signIn.email')}>
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label={t('radio.signIn.password')}>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy} className={`${btnRed} w-full disabled:opacity-50`}>
          {busy ? t('radio.signIn.busy') : t('radio.signIn.submit')}
        </button>
      </form>
      <p className="mt-5 text-[0.9375rem] text-text-2">
        {t('radio.signIn.help')}{' '}
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-white underline">
          {t('radio.signIn.contact')}
        </a>
      </p>
      <p className="mt-2 text-[0.9375rem] text-text-2">
        {t('radio.signIn.artist')}{' '}
        <Link to={ROUTES.LOGIN} className="text-white underline">
          {t('radio.signIn.artistLink')}
        </Link>
      </p>
    </Panel>
  );
}

export function RadioPasswordForm({ onDone, onExpired }: { onDone: (session: RadioSession) => void; onExpired: () => void }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const { error, setError, busy, submit } = useSubmit(onDone);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (next !== again) return setError(t('radio.password.different'));
    if (next === current) return setError(t('radio.password.same'));
    void submit(() =>
      changePassword(current, next).catch((e) => {
        if (!loadSession()) onExpired();
        throw e;
      })
    );
  };

  return (
    <Panel title={t('radio.password.title')} intro={t('radio.password.intro')}>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Field label={t('radio.password.current')}>
          <input type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
        </Field>
        <Field label={t('radio.password.next')}>
          <input type="password" required minLength={8} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
        </Field>
        <Field label={t('radio.password.again')}>
          <input type="password" required minLength={8} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} className={inputClass} />
        </Field>
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy} className={`${btnRed} w-full disabled:opacity-50`}>
          {t('radio.password.submit')}
        </button>
      </form>
    </Panel>
  );
}

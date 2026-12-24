import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { btnOutlineSmall, container, eyebrow } from '@/components/site/styles';
import { RadioPasswordForm, RadioSignIn } from '@/components/radio/RadioAccess';
import RadioDashboard from '@/components/radio/RadioDashboard';
import RadioPrograms from '@/components/radio/RadioPrograms';
import RadioSendEpisode from '@/components/radio/RadioSendEpisode';
import { loadSession, logout, RadioSession } from '@/lib/radio';

type Tab = 'dashboard' | 'send' | 'programs';

/** Espace des radios partenaires : connexion, premier mot de passe, puis tableau de bord et envoi. */
export default function Radio() {
  const { t } = useTranslation();
  const [session, setSession] = useState<RadioSession | null>(loadSession);
  const [tab, setTab] = useState<Tab>('dashboard');

  // Chaque étape s'ouvre en haut de page (sur téléphone, le formulaire précédent a pu faire défiler).
  const step = !session ? 'signIn' : session.mustChangePassword ? 'password' : tab;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  if (!session) return <RadioSignIn onDone={setSession} />;
  if (session.mustChangePassword) return <RadioPasswordForm onDone={setSession} onExpired={() => setSession(null)} />;

  const signOut = () => {
    void logout();
    setSession(null);
    setTab('dashboard');
  };
  const onExpired = () => setSession(null);

  return (
    <div className={`${container} flex flex-col gap-6 py-10`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={eyebrow}>{t('radio.eyebrow')}</p>
          <h1 className="mt-2 font-display text-[clamp(1.75rem,5vw,2.5rem)] font-extrabold leading-tight">{session.name}</h1>
        </div>
        <button type="button" onClick={signOut} className={btnOutlineSmall}>
          {t('radio.logout')}
        </button>
      </div>

      <div role="tablist" className="flex flex-wrap gap-2">
        {(['dashboard', 'send', 'programs'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-[42px] rounded-full border-2 px-[18px] text-[0.9375rem] font-bold text-white transition-colors ${
              tab === id ? 'border-primary bg-primary/15' : 'border-[#3A3A3A] hover:border-white'
            }`}
          >
            {t(`radio.tabs.${id}`)}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && <RadioDashboard onExpired={onExpired} onSend={() => setTab('send')} />}
      {tab === 'send' && <RadioSendEpisode onExpired={onExpired} onSent={() => setTab('dashboard')} />}
      {tab === 'programs' && <RadioPrograms onExpired={onExpired} />}
    </div>
  );
}

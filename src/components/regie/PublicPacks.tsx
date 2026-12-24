import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { container, eyebrow, lead, section, sectionTitle } from '@/components/site/styles';
import { fetchPublicPacks, requestAsAdvertiser } from '@/lib/regie';
import { Packs } from './Packs';
import { RequestForm } from './RequestForm';

/** Page Publicité : packs d'affichage et demande de devis. Rien ne s'affiche tant que la Régie est fermée. */
export function PublicPacks() {
  const { t } = useTranslation();
  const { data: packs } = useQuery({ queryKey: ['regie-packs'], queryFn: fetchPublicPacks, retry: 1, staleTime: 300_000 });
  const [chosen, setChosen] = useState('');
  const [sent, setSent] = useState(false);
  if (!packs?.length) return null;
  const pack = chosen || packs[0].id;
  return (
    <section className={section} id="affichage">
      <div className={container}>
        <p className={eyebrow}>{t('regie.public.eyebrow')}</p>
        <h2 className={sectionTitle}>{t('regie.public.title')}</h2>
        <p className={lead}>{t('regie.public.lead')}</p>
        <div className="mt-10"><Packs packs={packs} selected={pack} onSelect={setChosen} /></div>
        <div className="mt-6 rounded-[28px] border border-line bg-surface p-6 sm:p-8">
          <h3 className="mb-5 font-display text-2xl font-extrabold text-white">{t('regie.public.quote', { pack: t(`regie.packs.${pack}`) })}</h3>
          {sent ? <p role="status" className="text-lg text-white">{t('regie.public.sent')}</p>
            : <RequestForm askName pack={pack} onSend={requestAsAdvertiser} onSent={() => setSent(true)} />}
        </div>
      </div>
    </section>
  );
}

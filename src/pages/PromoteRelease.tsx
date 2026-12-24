import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { Empty, Panel, panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { Packs } from '@/components/regie/Packs';
import { RequestForm } from '@/components/regie/RequestForm';
import { btnOutlineSmall } from '@/components/site/styles';
import { useMyRegie, useRegieKey } from '@/hooks/use-my-regie';
import { monthName, requestAsArtist, STEPS, stepsDone, type MyCampaign, type MyRegie } from '@/lib/regie';

/** « Promouvoir ma sortie » : absente du menu tant que le serveur ne l'a pas ouverte. */
export default function PromoteRelease() {
  const { t } = useTranslation();
  const { data, isError, refetch } = useMyRegie();
  const state = data === null ? 'soon' : isError ? 'error' : 'loading';
  return (
    <DashboardPage title={t('regie.title')}>
      {data ? <Home regie={data} /> : (
        <section className={`${panel} flex flex-col items-start gap-3`} role="status">
          <p className="text-white">{t(`regie.${state}`)}</p>
          {state === 'error' && <button type="button" onClick={() => void refetch()} className={btnOutlineSmall}>{t('podcasts.error.retry')}</button>}
        </section>
      )}
    </DashboardPage>
  );
}

function Home({ regie }: { regie: MyRegie }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const key = useRegieKey();
  const [tab, setTab] = useState<'packs' | 'campaigns'>('packs');
  const [pack, setPack] = useState(regie.packs[0]?.id ?? '');
  const [sent, setSent] = useState(false);
  const show = (next: typeof tab) => { setTab(next); setSent(false); };
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <section className={`${panel} flex flex-col gap-2 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(255,0,0,.28),transparent_60%)] sm:p-7`}>
        <h3 className="font-display text-3xl font-extrabold leading-tight text-white">{t('regie.headline')}</h3>
        <p className="max-w-2xl leading-relaxed text-[#E0E0E0]">{t('regie.intro')}</p>
      </section>
      <div role="group" aria-label={t('regie.title')} className="flex flex-wrap gap-2">
        {(['packs', 'campaigns'] as const).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => show(name)}
            className={`min-h-11 rounded-full border px-4 text-sm font-bold transition-colors ${tab === name ? 'border-primary bg-primary/15 text-white' : 'border-white/20 text-[#E0E0E0] hover:border-white/50'}`}>
            {t(`regie.tabs.${name}`)}{name === 'campaigns' && regie.campaigns.length > 0 && ` (${regie.campaigns.length})`}
          </button>
        ))}
      </div>
      {tab === 'packs' ? (
        <>
          <Packs packs={regie.packs} selected={pack} onSelect={setPack} />
          <Panel title={t('regie.ask', { pack: t(`regie.packs.${pack}`) })}>
            <RequestForm pack={pack} onSend={requestAsArtist} onSent={() => { void queryClient.invalidateQueries({ queryKey: key }); setTab('campaigns'); setSent(true); }} />
          </Panel>
        </>
      ) : (
        <>
          {sent && <p role="status" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white">{t('regie.sent')}</p>}
          {regie.campaigns.length === 0 && !sent && <section className={panel}><Empty>{t('regie.noCampaign')}</Empty></section>}
          {regie.campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </>
      )}
    </div>
  );
}

function CampaignCard({ campaign: c }: { campaign: MyCampaign }) {
  const { t, i18n } = useTranslation();
  const number = useNumber();
  const done = stepsDone(c.status);
  const total = (key: 'views' | 'clicks') => c.ads.reduce((sum, ad) => sum + ad[key], 0);
  // Une ligne par emplacement : « Boutique, Moursal (3) ».
  const places = new Map<string, number>();
  c.supports.forEach((s) => { const line = `${t(`regie.types.${s.type}`)} : ${s.name}, ${s.place}`; places.set(line, (places.get(line) ?? 0) + 1); });
  return (
    <Panel title={`${t(`regie.packs.${c.pack}`)}${c.subject ? ` · ${c.subject}` : ''}`} aside={`${monthName(c.month, i18n.language)} · ${number(c.price)} FCFA`}>
      {done > 0 && (
        <ol aria-label={t('regie.progress')} className="grid grid-cols-5 gap-1.5">
          {STEPS.map((step, i) => (
            <li key={step} aria-current={i === done - 1 ? 'step' : undefined} className="flex min-w-0 flex-col gap-1.5">
              <span className={`h-2 rounded-full ${i < done ? 'bg-primary' : 'bg-white/10'}`} />
              <span className={`text-xs max-sm:sr-only ${i < done ? 'text-white' : 'text-[#C4C4C4]'}`}>{t(`regie.steps.${step}`)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="text-white">{t(`regie.tracking.${c.status}`)}{c.cancelReason ? ` ${t('regie.reason', { reason: c.cancelReason, interpolation: { escapeValue: false } })}` : ''}</p>
      {c.photos.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {c.photos.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer"><img src={url} alt={t('regie.photoAlt')} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" /></a>)}
        </div>
      )}
      {c.ads.length > 0 && <p className="text-[#E0E0E0]"><b className="tabular-nums text-white">{number(total('views'))}</b> {t('regie.views')} · <b className="tabular-nums text-white">{number(total('clicks'))}</b> {t('regie.clicks')}</p>}
      {places.size > 0 && (
        <details className="text-sm text-[#E0E0E0]">
          <summary className="cursor-pointer font-bold text-white">{t('regie.places', { count: c.supports.length })}</summary>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">{[...places].map(([line, count]) => <li key={line}>{line}{count > 1 && ` (${count})`}</li>)}</ul>
        </details>
      )}
    </Panel>
  );
}

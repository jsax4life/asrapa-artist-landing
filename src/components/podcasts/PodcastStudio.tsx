import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { useAuth } from '@/contexts/AuthContext';
import { fetchStudio, type Show, type ShowKind } from '@/lib/podcasts';
import { Cover } from './Cover';
import ShowDetails from './ShowDetails';
import ShowForm from './ShowForm';

type View = { name: 'list' } | { name: 'new'; kind: ShowKind } | { name: 'show'; id: string };
const KINDS: ShowKind[] = ['podcast', 'sketch'];

/** Podcasts et sketchs du créateur : ses émissions, une nouvelle émission, l'envoi et le suivi des épisodes. */
export default function PodcastStudio({ kind }: { kind?: ShowKind }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const client = useQueryClient();
  const queryKey = ['podcasts', user?.id];
  const { data, isError, refetch } = useQuery({ queryKey, queryFn: fetchStudio, retry: 1 });
  const [view, setView] = useState<View>({ name: 'list' });
  const top = useRef<HTMLDivElement>(null);
  const refresh = () => client.invalidateQueries({ queryKey: ['podcasts'] });

  useEffect(() => setView({ name: 'list' }), [kind]);

  // Chaque étape s'ouvre en haut (sur téléphone, le formulaire précédent a pu faire défiler).
  const open = (next: View) => {
    setView(next);
    top.current?.scrollIntoView({ block: 'nearest' });
  };

  if (!data || data.state === 'soon') {
    const state = data ? 'soon' : isError ? 'error' : 'loading';
    return (
      <section className={`${panel} flex flex-col items-start gap-3`} role="status">
        <h3 className="text-lg font-bold text-white">{t(`podcasts.${state}.title`)}</h3>
        {state !== 'loading' && <p className="max-w-2xl text-sm leading-relaxed text-[#C4C4C4]">{t(`podcasts.${state}.text`)}</p>}
        {state === 'error' && <button type="button" onClick={() => void refetch()} className={btnOutlineSmall}>{t('podcasts.error.retry')}</button>}
      </section>
    );
  }

  const { options } = data;
  const shows = kind ? data.shows.filter((s) => s.kind === kind) : data.shows;
  const current = view.name === 'show' ? data.shows.find((s) => s.id === view.id) : null;
  const toList = () => open({ name: 'list' });

  return (
    <div ref={top} className="flex scroll-mt-20 flex-col gap-4 sm:gap-6">
      {view.name === 'new' ? (
        <ShowForm
          kind={view.kind}
          options={options}
          onCancel={toList}
          onSaved={async (id) => {
            await refresh();
            open({ name: 'show', id });
          }}
        />
      ) : current ? (
        <ShowDetails key={current.id} show={current} options={options} onBack={toList} onChanged={refresh} />
      ) : (
        <>
          <p className="max-w-3xl text-sm leading-relaxed text-[#C4C4C4]">{t(options.payment.required ? 'podcasts.intro' : 'podcasts.trial.intro')}</p>
          <div className="flex flex-wrap items-center gap-3">
            {(kind ? [kind] : KINDS).map((k) => (
              <button
                key={k}
                type="button"
                disabled={data.shows.length >= options.maxShows}
                onClick={() => open({ name: 'new', kind: k })}
                className={`${k === (kind ?? 'podcast') ? btnRedSmall : btnOutlineSmall} disabled:opacity-50`}
              >
                <Plus className="size-4" aria-hidden="true" />
                {t(`podcasts.create.${k}`)}
              </button>
            ))}
            {data.shows.length >= options.maxShows && <span className="text-sm text-[#C4C4C4]">{t('podcasts.maxShows', { max: options.maxShows })}</span>}
          </div>
          {shows.length === 0 ? (
            <section className={panel}>
              <h3 className="text-lg font-bold text-white">{t('podcasts.steps.title')}</h3>
              <ol className="mt-4 grid gap-4 md:grid-cols-2">
                {(t(options.payment.required ? 'podcasts.steps.items' : 'podcasts.trial.steps', { returnObjects: true }) as string[]).map((step, i) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-[#E0E0E0]">
                    <b className="text-2xl leading-none text-[#FF3B30]">{i + 1}</b>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <ul className="grid gap-4 xl:grid-cols-2">
              {shows.map((show) => (
                <ShowCard key={show.id} show={show} onOpen={() => open({ name: 'show', id: show.id })} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function ShowCard({ show, onOpen }: { show: Show; onOpen: () => void }) {
  const { t } = useTranslation();
  const number = useNumber();
  const { published, pending, accepted, rejected } = show.episodes;
  return (
    <li className={`${panel} flex flex-wrap items-center gap-4`}>
      <Cover url={show.coverUrl} className="size-24" />
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
        <span className="text-xs text-[#C4C4C4]">{t(`podcasts.kind.${show.kind}`)} · {show.category.name}</span>
        <h3 className="break-words text-lg font-bold leading-tight text-white">{show.title}</h3>
        <p className="text-sm text-[#C4C4C4]">
          {t('podcasts.counts.published', { count: published })} · {t('podcasts.counts.plays', { count: show.plays, formatted: number(show.plays) })} · {t('podcasts.counts.followers', { count: show.followers, formatted: number(show.followers) })}
        </p>
        {show.status === 'hidden' && <p className="text-sm text-[#FF8A80]">{t('podcasts.hidden')}</p>}
        {!show.coverUrl && <p className="text-sm text-[#FF8A80]">{t('podcasts.coverMissing')}</p>}
        {(accepted > 0 || pending > 0 || rejected > 0) && (
          <p className="text-sm text-[#E0E0E0]">
            {[accepted > 0 && t('podcasts.counts.accepted', { count: accepted }), pending > 0 && t('podcasts.counts.pending', { count: pending }), rejected > 0 && t('podcasts.counts.rejected', { count: rejected })].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
      <button type="button" onClick={onOpen} aria-label={t('podcasts.openNamed', { title: show.title })} className={btnOutlineSmall}>
        {t('podcasts.open')}
      </button>
    </li>
  );
}

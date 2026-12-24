import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { Empty, Kpi, KpiGrid, Panel, panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { Cover } from '@/components/podcasts/Cover';
import { btnOutlineSmall } from '@/components/site/styles';
import Certificate from '@/components/legend/Certificate';
import { Disc } from '@/components/legend/Disc';
import { useMyLegend } from '@/hooks/use-my-legend';
import { progressOf, type LegendCertificate, type LegendSong, type MyLegend } from '@/lib/legend';

/** « Mes distinctions » : absente du menu tant que le serveur ne l'a pas ouverte. */
export default function MyDistinctions() {
  const { t } = useTranslation();
  const { data, isError, refetch } = useMyLegend();
  const state = data === null ? 'soon' : isError ? 'error' : 'loading';
  return (
    <DashboardPage title={t('legend.title')}>
      {data ? <Home legend={data} /> : (
        <section className={`${panel} flex flex-col items-start gap-3`} role="status">
          <p className="text-white">{t(`legend.${state}`)}</p>
          {state === 'error' && <button type="button" onClick={() => void refetch()} className={btnOutlineSmall}>{t('podcasts.error.retry')}</button>}
        </section>
      )}
    </DashboardPage>
  );
}

const useDay = () => {
  const { i18n } = useTranslation();
  return (iso: string) => new Date(iso).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Ndjamena' });
};

function Home({ legend }: { legend: MyLegend }) {
  const { t } = useTranslation();
  const number = useNumber();
  const day = useDay();
  const [open, setOpen] = useState<LegendCertificate | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <section className={`${panel} flex flex-col gap-2 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(255,0,0,.28),transparent_60%)] sm:p-7`}>
        <h3 className="font-display text-3xl font-extrabold leading-tight text-white">{t('legend.headline')}</h3>
        <p className="max-w-2xl leading-relaxed text-[#E0E0E0]">{t('legend.intro', { plays: legend.minPlays })}</p>
        {!legend.launched && (
          <p role="status" className="font-bold text-white">
            {legend.launchDate ? t('legend.startsOn', { date: day(`${legend.launchDate}T12:00:00Z`) }) : t('legend.notStarted')}
          </p>
        )}
      </section>

      <KpiGrid label={t('legend.title')}>
        {legend.levels.map((l) => (
          <Kpi key={l.level} highlight={l.granted > 0} label={t(`legend.levels.${l.level}`)} value={legend.launched ? number(l.granted) : '—'} hint={t('legend.prime', { amount: number(l.prime) })} />
        ))}
      </KpiGrid>

      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title={t('legend.onTheWay')} aside={t('legend.unit')}>
          {legend.songs.length === 0 ? <Empty>{t('legend.noSong')}</Empty> : (
            <ul className="flex flex-col gap-2.5">{legend.songs.map((s) => <SongRow key={s.songId} song={s} launched={legend.launched} />)}</ul>
          )}
          {legend.songsCount > legend.songs.length && <p className="text-[0.8125rem] text-[#C4C4C4]">{t('legend.shown', { shown: legend.songs.length, total: legend.songsCount })}</p>}
        </Panel>

        <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
          <Panel title={t('legend.certificates')}>
            {legend.certificates.length === 0 ? <Empty>{t('legend.noCertificate')}</Empty> : (
              <ul className="flex flex-col gap-3">
                {legend.certificates.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/5 p-3">
                    <Disc level={c.level} />
                    <span className="flex min-w-0 flex-1 basis-40 flex-col">
                      <b className="text-white">{c.songTitle} · {t(`legend.levels.${c.level}`)}</b>
                      <span className="text-sm text-[#C4C4C4]">{c.number} · {day(c.grantedAt)}</span>
                      <span className="text-sm text-[#C4C4C4]">{t(c.primePaid ? 'legend.primePaid' : 'legend.primeWaiting', { amount: number(c.prime) })}</span>
                    </span>
                    <button type="button" onClick={() => setOpen(c)} className={btnOutlineSmall}>{t('legend.seeCertificate')}</button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={t('legend.together')}>
            <p className="text-[#E0E0E0]">
              <b className="mr-2 text-2xl tabular-nums text-white">{legend.launched ? number(legend.artistListeners) : '—'}</b>
              {t('legend.togetherHint')}
            </p>
            {legend.ranks.length > 0 && (
              <ul className="flex flex-col gap-2 border-t border-white/10 pt-4">
                {legend.ranks.map((r) => (
                  <li key={r.songId} className="flex justify-between gap-3 text-[#E0E0E0]">
                    <span className="min-w-0 truncate">{r.title}</span>
                    <b className="shrink-0 text-white">{t('legend.rank', { rank: r.rank, genre: r.genre })}</b>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={t('legend.benefitsTitle')}>
            <ul className="flex flex-col gap-3">
              {legend.levels.map((l) => (
                <li key={l.level} className="flex items-start gap-3">
                  <Disc level={l.level} className="size-7" />
                  <span className="text-sm leading-relaxed text-[#E0E0E0]"><b className="text-white">{t(`legend.levels.${l.level}`)}</b> : {t(`legend.benefits.${l.level}`)}</span>
                </li>
              ))}
            </ul>
            <p className="text-[0.8125rem] leading-relaxed text-[#C4C4C4]">{t('legend.primeRule')}</p>
          </Panel>
        </div>
      </div>
      {open && <Certificate certificate={open} onClose={close} />}
    </div>
  );
}

function SongRow({ song, launched }: { song: LegendSong; launched: boolean }) {
  const { t } = useTranslation();
  const number = useNumber();
  const day = useDay();
  const { next, review, reached } = song;
  return (
    <li className="flex items-center gap-4 rounded-2xl bg-white/5 p-3">
      <Cover url={song.coverUrl} className="size-16" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <b className="min-w-0 truncate text-white">{song.title}</b>
          {reached && <span className="flex items-center gap-1.5 text-sm font-bold text-white"><Disc level={reached} className="size-5" />{t(`legend.levels.${reached}`)}</span>}
        </div>
        {next && (
          <>
            <div role="progressbar" aria-label={t('legend.toward', { level: t(`legend.levels.${next.level}`) })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressOf(song)} className="h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${progressOf(song)}%` }} />
            </div>
            <span className="flex flex-wrap justify-between gap-x-3 text-sm text-[#C4C4C4]">
              <span>{t('legend.toward', { level: t(`legend.levels.${next.level}`) })}</span>
              <span className="tabular-nums">{launched ? number(song.qualified) : '—'} / {number(next.threshold)}</span>
            </span>
          </>
        )}
        {launched && song.qualified > 0 && <span className="text-[0.8125rem] text-[#C4C4C4]">{t('legend.split', { subscribers: number(song.subscribers), phones: number(song.phones) })}</span>}
        {review && (
          <span className="text-sm font-bold text-[#FFB74D]">
            {t(`legend.review.${review.step}`, { level: t(`legend.levels.${review.level}`), date: day(review.endsAt) })}
          </span>
        )}
      </div>
    </li>
  );
}

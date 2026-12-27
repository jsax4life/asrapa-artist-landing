import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Heart, Music, Play, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { MyStories } from '@/components/stories/MyStories';
import { Empty, Kpi, KpiGrid, Panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { fetchShortsStats, splitTitles, type ShortsStats } from '@/lib/shorts-stats';

type TopShort = ShortsStats['topShorts'][number];

/** « Mes titres en Shorts » : ce que les vidéos des auditeurs font pour les titres de l'artiste. */
const ShortsStatsPage = () => {
  const { t, i18n } = useTranslation();
  const number = useNumber();
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['shorts-stats', user?.id],
    queryFn: fetchShortsStats,
    staleTime: 60 * 1000,
    retry: 1,
  });
  const state = query.isError ? 'error' : query.data?.state ?? 'loading';
  const stats = query.data?.state === 'ready' ? query.data.stats : null;
  const { withShorts, without } = splitTitles(stats);
  const [playing, setPlaying] = useState<TopShort | null>(null);
  const day = (iso: string) => new Date(iso).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', timeZone: 'Africa/Ndjamena' });

  return (
    <DashboardPage title={t('shortsPage.title')}>
      <p className="max-w-3xl text-sm leading-relaxed text-[#C4C4C4]">{t('shortsPage.intro')}</p>

      {state !== 'ready' && (
        <p role="status" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#E0E0E0]">
          {t(`shortsPage.notice.${state}`)}
        </p>
      )}

      <MyStories />

      <KpiGrid label={t('shortsPage.kpi.label')}>
        <Kpi label={t('shortsPage.kpi.shorts')} value={number(stats?.totals.shorts)} hint={t('shortsPage.kpi.shortsHint', { count: stats?.totals.last30Days ?? 0, formatted: number(stats?.totals.last30Days) })} />
        <Kpi label={t('shortsPage.kpi.creators')} value={number(stats?.totals.creators)} hint={t('shortsPage.kpi.creatorsHint')} />
        <Kpi label={t('shortsPage.kpi.views')} value={number(stats?.totals.views)} hint={t('shortsPage.kpi.viewsHint')} />
        <Kpi label={t('shortsPage.kpi.likes')} value={number(stats?.totals.likes)} hint={t('shortsPage.kpi.likesHint', { shares: number(stats?.totals.shares) })} />
        <Kpi
          highlight
          label={t('shortsPage.kpi.listens')}
          value={number(stats?.totals.listensFromShorts.last30Days)}
          hint={t('shortsPage.kpi.listensHint', { total: number(stats?.totals.listensFromShorts.total) })}
        />
      </KpiGrid>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title={t('shortsPage.titles.title')} aside={t('shortsPage.titles.aside')}>
          {withShorts.length === 0 ? (
            <Empty>{stats ? t('shortsPage.titles.empty') : '—'}</Empty>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {withShorts.map((row, i) => (
                <li key={row.song.id} className="flex items-center gap-3">
                  <span className="w-5 text-right font-bold text-[#FF3B30] tabular-nums">{i + 1}</span>
                  {row.song.coverPhotoUrl ? (
                    <img src={row.song.coverPhotoUrl} alt="" className="size-11 rounded-xl object-cover" />
                  ) : (
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[#2A2422]"><Music className="size-4 text-[#C4C4C4]" /></span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="truncate text-sm text-white">{row.song.title}</b>
                    <span className="text-xs text-[#C4C4C4]">
                      {t('shortsPage.titles.detail', { creators: number(row.creators), views: number(row.views), likes: number(row.likes) })}
                    </span>
                  </span>
                  <span className="flex flex-col items-end">
                    <b className="text-sm text-white tabular-nums">{t('shortsPage.titles.shorts', { count: row.shorts, formatted: number(row.shorts) })}</b>
                    {row.last7Days > 0 && (
                      <span className="text-xs text-[#FF8A80]">{t('shortsPage.titles.week', { formatted: number(row.last7Days) })}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {without.length > 0 && (
            <p className="border-t border-white/10 pt-3 text-xs leading-relaxed text-[#C4C4C4]">
              {t('shortsPage.titles.without', { count: without.length, titles: without.slice(0, 3).map((x) => `« ${x.song.title} »`).join(', ') })}
            </p>
          )}
        </Panel>

        <Panel title={t('shortsPage.top.title')} aside={t('shortsPage.top.aside')}>
          {!stats || stats.topShorts.length === 0 ? (
            <Empty>{stats ? t('shortsPage.top.empty') : '—'}</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stats.topShorts.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={!s.videoUrl}
                  onClick={() => setPlaying(s)}
                  aria-label={t('shortsPage.top.play', { creator: s.creator?.username ?? '' })}
                  className="group relative aspect-[9/16] overflow-hidden rounded-2xl bg-[#2A2422] text-left"
                >
                  {s.thumbnailUrl && <img src={s.thumbnailUrl} alt="" className="absolute inset-0 size-full object-cover" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  {s.challenge?.pickedByArtist && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[0.6875rem] font-bold text-white">
                      <Star className="size-3" /> {t('shortsPage.top.picked')}
                    </span>
                  )}
                  <span className="absolute inset-x-2 bottom-2 flex flex-col gap-0.5">
                    <b className="truncate text-xs text-white">@{s.creator?.username ?? '—'}</b>
                    <span className="truncate text-[0.6875rem] text-[#E0E0E0]">{s.songTitle}</span>
                    <span className="flex gap-2.5 text-[0.6875rem] text-white tabular-nums">
                      <span className="flex items-center gap-1"><Play className="size-3" />{number(s.views)}</span>
                      <span className="flex items-center gap-1"><Heart className="size-3" />{number(s.likes)}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title={t('shortsPage.challenges.title')}>
        {!stats || stats.challenges.length === 0 ? (
          <Empty>{stats ? t('shortsPage.challenges.empty') : '—'}</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {stats.challenges.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-white/[0.04] px-4 py-3">
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="text-sm text-white">{c.title}</b>
                  <span className="text-xs text-[#C4C4C4]">
                    {[c.song?.title, t('shortsPage.challenges.dates', { from: day(c.startsAt), to: day(c.endsAt) })].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className="text-sm text-[#E0E0E0]">
                  {t('shortsPage.challenges.entries', { count: c.participations, formatted: number(c.participations) })}
                  {' · '}
                  {t('shortsPage.challenges.picks', { count: c.picksCount, formatted: number(c.picksCount) })}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.isOpen ? 'bg-primary/20 text-[#FF8A80]' : 'bg-white/10 text-[#E0E0E0]'}`}>
                  {t(c.isOpen ? 'shortsPage.challenges.open' : 'shortsPage.challenges.ended')}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs leading-relaxed text-[#C4C4C4]">{t('shortsPage.challenges.help')}</p>
      </Panel>

      {playing?.videoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('shortsPage.top.play', { creator: playing.creator?.username ?? '' })}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPlaying(null)}
        >
          <div className="flex max-h-full flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <video src={playing.videoUrl} controls autoPlay playsInline className="max-h-[80vh] rounded-2xl bg-black" />
            {playing.caption && <p className="max-w-sm text-center text-sm text-white">{playing.caption}</p>}
            <button type="button" onClick={() => setPlaying(null)} className="min-h-11 rounded-full border border-white/30 px-5 text-sm text-white hover:bg-white/10">
              {t('shortsPage.top.close')}
            </button>
          </div>
        </div>
      )}
    </DashboardPage>
  );
};

export default ShortsStatsPage;

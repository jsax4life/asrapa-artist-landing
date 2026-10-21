import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatNombre, useLandingSpotlight, useLandingStats } from '@/hooks/use-landing-data';
import { artistDisplayName, trackCoverUrl } from '@/lib/landing-spotlight';

/**
 * Carte « AsraPa aujourd'hui » : vrais chiffres de GET /settings/landing-stats.
 * Chargement : « — ». Erreur : carte masquée. Les auditeurs ne sont pas affichés.
 * Le titre en tendance (GET /settings/landing-spotlight) n'apparaît que s'il est disponible.
 */
const STATS = [
  { key: 'songs', labelKey: 'site.live.songs' },
  { key: 'artists', labelKey: 'site.live.artists' },
  { key: 'cities', labelKey: 'site.live.cities' },
] as const;

export const LiveStatsCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t, i18n } = useTranslation();
  const stats = useLandingStats();
  const spotlight = useLandingSpotlight();

  if (stats.isError) return null;

  const track = spotlight.data?.currentTrack;
  const cover = track ? trackCoverUrl(track) || track.genre?.coverImageUrl : undefined;

  return (
    <div
      className={`rounded-2xl border border-line bg-[rgba(11,11,11,0.94)] px-4 py-3.5 backdrop-blur-md ${className}`}
      aria-label={t('site.live.aria')}
      aria-busy={stats.isLoading}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[0.9375rem] font-bold">{t('site.live.title')}</span>
        <span className="inline-flex items-center gap-1.5 text-xs text-text-3">
          <i className="size-[7px] rounded-full bg-primary" aria-hidden="true" />
          {t('site.live.badge')}
        </span>
      </div>
      <dl className="mt-2.5 grid grid-cols-3 gap-1.5">
        {STATS.map((stat) => (
          <div key={stat.key} className="flex min-w-0 flex-col-reverse rounded-[10px] bg-surface-2 p-2">
            <dt className="text-[0.6875rem] leading-snug text-text-3">{t(stat.labelKey)}</dt>
            <dd className="font-display text-lg font-extrabold tabular-nums">
              {stats.data ? formatNombre(stats.data[stat.key], i18n.language) : '—'}
            </dd>
          </div>
        ))}
      </dl>
      {track ? (
        <div className="mt-2.5 flex min-w-0 items-center gap-2.5 border-t border-line pt-2.5">
          {cover ? (
            <img src={cover} alt="" className="size-10 flex-none rounded-lg bg-surface-2 object-cover" />
          ) : null}
          <div className="min-w-0">
            <small className="block text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-primary">
              {t('site.live.trending')}
            </small>
            <b className="block truncate text-sm">{track.title}</b>
            {track.artist ? (
              <span className="block truncate text-[0.8125rem] text-text-2">{artistDisplayName(track.artist)}</span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default LiveStatsCard;

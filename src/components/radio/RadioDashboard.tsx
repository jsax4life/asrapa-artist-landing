import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { btnRedSmall, card } from '@/components/site/styles';
import {
  chadDay,
  Compliance,
  EpisodeStatus,
  getDashboard,
  getPrograms,
  monthDays,
  RadioDashboard as Dashboard,
  RadioEpisode,
  shiftMonth,
  shortDay,
} from '@/lib/radio';
import RadioLogo from './RadioLogo';
import { ErrorText, isExpired, useRadioError } from './shared';

const DAY_COLORS = ['bg-[#4A2B2B]', 'bg-[#8A5A2B]', 'bg-[#7A5F1C]', 'bg-[#1F6B42]'];
const STATUS_STYLE: Record<EpisodeStatus, string> = {
  pending: 'bg-[rgba(240,153,90,0.18)] text-[#F0995A]',
  published: 'bg-[rgba(46,139,87,0.25)] text-[#8FD6AE]',
  rejected: 'bg-[rgba(255,0,0,0.18)] text-[#FF8A80]',
  deleted: 'bg-white/[0.08] text-text-2',
};

export default function RadioDashboard({ onExpired, onSend }: { onExpired: () => void; onSend: () => void }) {
  const { t, i18n } = useTranslation();
  const errorText = useRadioError();
  const currentMonth = chadDay().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [data, setData] = useState<Dashboard | null>(null);
  const [programs, setPrograms] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setError('');
    Promise.all([getDashboard(month), getPrograms()])
      .then(([dashboard, list]) => {
        if (!current) return;
        setData(dashboard);
        setPrograms(new Map(list.map((p) => [p._id, p.name])));
      })
      .catch((e) => {
        if (!current) return;
        if (isExpired(e)) onExpired();
        else setError(errorText(e));
      });
    return () => {
      current = false; // un mois choisi entre-temps l'emporte
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  if (error) return <ErrorText>{error}</ErrorText>;
  if (!data) return <LoadingSpinner />;

  const { compliance, episodes, pending } = data;
  const rejected = episodes.filter((e) => e.status === 'rejected').length;
  const monthName = new Intl.DateTimeFormat(i18n.language, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${month}-01T00:00:00Z`)
  );
  const monthButton = 'grid size-11 place-items-center rounded-full border border-[#3A3A3A] text-xl font-bold hover:border-white disabled:opacity-30';

  const remark = (episode: RadioEpisode) => {
    if (episode.status === 'rejected') return `${t('radio.remark.reason')} ${episode.rejectReason ?? '—'}`;
    if (episode.status === 'deleted') return episode.deleteReason ? t(`radio.deleteReason.${episode.deleteReason}`) : '';
    return t(`radio.remark.${episode.status}`);
  };

  const kpis = [
    { id: 'pending', value: pending },
    { id: 'programs', value: `${compliance.programsPublished} / ${compliance.target}` },
    { id: 'days', value: `${compliance.daysMet} / ${compliance.daysElapsed}` },
    { id: 'rejected', value: rejected },
  ];

  return (
    <div className="flex flex-col gap-6">
      <RadioLogo name={data.station.name} logoUrl={data.station.logoUrl} onExpired={onExpired} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('radio.activity')}</h2>
        <div className="flex items-center gap-2">
          <button type="button" className={monthButton} aria-label={t('radio.month.previous')} onClick={() => setMonth(shiftMonth(month, -1))}>
            ‹
          </button>
          <b className="min-w-[8.5rem] text-center capitalize">{monthName}</b>
          <button type="button" className={monthButton} aria-label={t('radio.month.next')} disabled={month >= currentMonth} onClick={() => setMonth(shiftMonth(month, 1))}>
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(({ id, value }) => (
          <div key={id} className={`${card} flex flex-col gap-1.5 p-4 ${id === 'rejected' && rejected ? '!border-primary' : ''}`}>
            <span className="text-[0.9375rem] text-text-2">{t(`radio.kpi.${id}`)}</span>
            <b className="text-3xl tabular-nums">{value}</b>
            <span className="text-sm text-text-2">{t(`radio.kpi.${id}Caption`)}</span>
          </div>
        ))}
      </div>

      <section className={`${card} flex flex-col gap-3 p-5`}>
        <h3 className="font-bold">{t('radio.daily')}</h3>
        <ComplianceDays compliance={compliance} month={month} />
      </section>

      {episodes.length === 0 ? (
        <section className={`${card} flex flex-col items-start gap-4 p-5 text-text-2`}>
          {t('radio.empty')}
          <button type="button" onClick={onSend} className={btnRedSmall}>
            {t('radio.tabs.send')}
          </button>
        </section>
      ) : (
        <ul className="flex flex-col gap-3">
          {episodes.map((episode) => (
            <li key={episode.id} className={`${card} flex flex-col gap-1.5 p-4 md:flex-row md:items-center md:justify-between md:gap-6`}>
              <div className="min-w-0">
                <p className="font-bold">{episode.title}</p>
                <p className="text-sm text-text-2">
                  {[programs.get(episode.programId), t('radio.airedOn', { date: shortDay(episode.broadcastDay) })].filter(Boolean).join(' · ')}
                </p>
                <p className="text-sm text-text-2">
                  {remark(episode)}
                  {episode.status === 'published' && ` · ${t('radio.until', { date: shortDay(episode.expiresOn) })}`}
                </p>
              </div>
              <span className={`self-start rounded-full px-3 py-1 text-sm font-bold md:self-center ${STATUS_STYLE[episode.status]}`}>
                {t(`radio.status.${episode.status}`)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Une case par jour du mois, colorée selon le nombre de programmes publiés ce jour-là. */
function ComplianceDays({ compliance, month }: { compliance: Compliance; month: string }) {
  const { t } = useTranslation();
  const byDay = new Map(compliance.days.map((d) => [d.day, d.programs]));
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(32px,1fr))] gap-1">
        {monthDays(month).map((day) => {
          const count = byDay.get(day);
          const label = count === undefined ? t('radio.day.future', { day: shortDay(day) }) : t('radio.day.done', { day: shortDay(day), count });
          return (
            <span
              key={day}
              title={label}
              aria-label={label}
              role="img"
              className={`grid h-8 place-items-center rounded-md text-xs tabular-nums ${count === undefined ? 'bg-white/[0.05] text-text-3' : `${DAY_COLORS[Math.min(count, 3)]} text-white`}`}
            >
              {Number(day.slice(8))}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-text-2">
        {[3, 2, 1, 0].map((n) => (
          <span key={n} className="inline-flex items-center gap-1.5">
            <span className={`size-3 rounded-sm ${DAY_COLORS[n]}`} />
            {t(`radio.legend.${n}`)}
          </span>
        ))}
      </div>
    </>
  );
}

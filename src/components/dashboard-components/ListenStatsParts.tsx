import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Music } from 'lucide-react';
import { formatNombre } from '@/hooks/use-landing-data';
import { formatDay, STATS_PERIODS, type ListenStats, type StatsPeriod } from '@/lib/listen-stats';

export const panel = 'rounded-[28px] border border-white/10 bg-[rgba(28,24,23,0.9)] p-5';
const axis = { tick: { fill: 'hsl(var(--muted-foreground))', fontSize: 12 }, axisLine: { stroke: 'hsl(var(--border))' }, tickLine: false };

/** « — » quand le chiffre est inconnu : on n'affiche jamais un zéro qu'on n'a pas compté. */
export function useNumber() {
  const { i18n } = useTranslation();
  return (value: number | null | undefined) => (value === null || value === undefined ? '—' : formatNombre(value, i18n.language));
}

interface KpiProps { label: string; value: string; hint: string; unit?: string; highlight?: boolean }

export function Kpi({ label, value, hint, unit, highlight }: KpiProps) {
  return (
    <div className={`flex flex-col gap-1.5 rounded-[28px] border p-5 ${highlight ? 'border-primary/40 bg-primary/10' : 'border-white/10 bg-[rgba(28,24,23,0.9)]'}`}>
      <span className={`text-xs uppercase tracking-[0.14em] ${highlight ? 'text-[#FF8A80]' : 'text-[#C4C4C4]'}`}>{label}</span>
      <b className="text-[2.25rem] leading-none tabular-nums text-white">
        {value}
        {unit ? <span className="ml-1.5 text-base text-[#FF5A50]">{unit}</span> : null}
      </b>
      <span className="text-[0.8125rem] text-[#C4C4C4]">{hint}</span>
    </div>
  );
}

export const KpiGrid = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <section aria-label={label} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-3.5">{children}</section>
);

export function Panel({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={`${panel} flex min-w-0 flex-col gap-4`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {aside ? <span className="text-[0.8125rem] text-[#C4C4C4]">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="py-6 text-center text-sm leading-relaxed text-[#C4C4C4]">{children}</p>
);

export function PeriodPicker({ value, onChange }: { value: StatsPeriod; onChange: (period: StatsPeriod) => void }) {
  const { t } = useTranslation();
  return (
    <div role="group" aria-label={t('artistStats.period.label')} className="flex flex-wrap gap-2">
      {STATS_PERIODS.map((period) => (
        <button
          key={period}
          type="button"
          aria-pressed={value === period}
          onClick={() => onChange(period)}
          className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${value === period ? 'border-primary bg-primary/15 text-white' : 'border-white/20 text-[#E0E0E0] hover:border-white/50'}`}
        >
          {t(`artistStats.period.${period}`)}
        </button>
      ))}
    </div>
  );
}

/** Explique pourquoi des chiffres manquent ou depuis quand ils sont comptés. */
export function StatsNotice({ state, stats }: { state: 'loading' | 'error' | 'ready' | 'soon' | 'locked'; stats: ListenStats | null }) {
  const { t, i18n } = useTranslation();
  let message: string | null = null;
  if (state === 'loading') message = t('artistStats.notice.loading');
  else if (state !== 'ready') message = t(`artistStats.notice.${state}`);
  else if (!stats?.trackingSince) message = t('artistStats.notice.empty');
  else if (stats.series.some((day) => day.direct === null)) {
    const date = new Date(stats.trackingSince).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' });
    message = t('artistStats.notice.since', { date });
  }
  if (!message) return null;
  return <p role="status" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[#E0E0E0]">{message}</p>;
}

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <span className="flex items-center gap-1.5">
    <span className="size-2.5 rounded-[3px]" style={{ background: color }} />
    {label}
  </span>
);

const DIRECT = '#E0E0E0';
const SHORTS = '#FF0000';

/** Par jour ou par mois : écoutes (directes + Shorts empilées) ou auditeurs. */
export function ListenChart({ stats, mode }: { stats: ListenStats | null; mode: 'listens' | 'listeners' }) {
  const { t, i18n } = useTranslation();
  const known = stats?.series.some((day) => (mode === 'listens' ? (day.direct ?? 0) + (day.shorts ?? 0) : day.listeners ?? 0) > 0);
  if (!stats || !known) return <Empty>{t(stats?.trackingSince ? 'artistStats.chart.none' : 'artistStats.chart.unknown')}</Empty>;
  return (
    <>
      <div className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats.series} margin={{ left: -20, right: 0, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.07)" />
            <XAxis dataKey="date" tickFormatter={(day) => formatDay(day, i18n.language)} minTickGap={24} {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.06)' }}
              labelFormatter={(day) => formatDay(String(day), i18n.language)}
              contentStyle={{ background: '#141110', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12 }}
              labelStyle={{ color: '#fff' }}
              itemStyle={{ color: '#E0E0E0' }}
            />
            {mode === 'listens' ? (
              <>
                <Bar dataKey="direct" stackId="a" fill={DIRECT} name={t('artistStats.chart.direct')} isAnimationActive={false} />
                <Bar dataKey="shorts" stackId="a" fill={SHORTS} name={t('artistStats.chart.shorts')} isAnimationActive={false} />
              </>
            ) : (
              <Bar dataKey="listeners" fill={DIRECT} name={t('artistStats.kpi.listeners')} isAnimationActive={false} />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {mode === 'listens' ? (
        <div className="flex flex-wrap gap-4 text-[0.8125rem] text-[#E0E0E0]">
          <LegendItem color={DIRECT} label={t('artistStats.chart.direct')} />
          <LegendItem color={SHORTS} label={t('artistStats.chart.shorts')} />
        </div>
      ) : null}
    </>
  );
}

function Meter({ label, value, total }: { label: string; value: number; total: number }) {
  const number = useNumber();
  return (
    <li className="flex flex-col gap-1.5">
      <span className="flex justify-between gap-3 text-sm">
        <span className="text-white">{label}</span>
        <span className="tabular-nums text-[#C4C4C4]">{number(value)}</span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-white/10">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${(value / total) * 100}%` }} />
      </span>
    </li>
  );
}

export function CitiesPanel({ stats }: { stats: ListenStats | null }) {
  const { t } = useTranslation();
  const cities = stats?.cities;
  const rows = cities
    ? [
        ...cities.top.map((row) => ({ label: row.city, value: row.listeners })),
        { label: t('artistStats.cities.others'), value: cities.others },
        { label: t('artistStats.cities.unknown'), value: cities.unknown },
      ].filter((row) => row.value > 0)
    : [];
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <Panel title={t('artistStats.cities.title')} aside={t('artistStats.cities.unit')}>
      {rows.length ? (
        <ul className="flex flex-col gap-3">{rows.map((row) => <Meter key={row.label} {...row} total={total} />)}</ul>
      ) : (
        <Empty>{t('artistStats.cities.none')}</Empty>
      )}
      <p className="text-xs text-[#C4C4C4]">{t('artistStats.cities.note')}</p>
    </Panel>
  );
}

export function AgesPanel({ stats }: { stats: ListenStats | null }) {
  const { t } = useTranslation();
  const ages = stats?.ages;
  const rows = ages
    ? [
        ...ages.bands.map((row) => ({ label: t(`artistStats.ages.bands.${row.band}`), value: row.listeners })),
        { label: t('artistStats.ages.unknown'), value: ages.unknown },
      ].filter((row) => row.value > 0)
    : [];
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <Panel title={t('artistStats.ages.title')} aside={t('artistStats.cities.unit')}>
      {rows.length ? (
        <ul className="flex flex-col gap-3">{rows.map((row) => <Meter key={row.label} {...row} total={total} />)}</ul>
      ) : (
        <Empty>{t('artistStats.ages.none')}</Empty>
      )}
      <p className="text-xs text-[#C4C4C4]">{t('artistStats.ages.note')}</p>
    </Panel>
  );
}

/** Ce que le serveur connaît déjà : pas de partages, qui ne sont pas comptés pour les titres. */
export function EngagementPanel({ stats }: { stats: ListenStats | null }) {
  const { t } = useTranslation();
  const number = useNumber();
  return (
    <Panel title={t('artistStats.engagement.title')} aside={t('artistStats.engagement.unit')}>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {(['likes', 'playlists', 'downloads'] as const).map((key) => (
          <div key={key} className="flex min-w-0 flex-col-reverse justify-end gap-1">
            <dt className="text-[0.8125rem] text-[#C4C4C4]">{t(`artistStats.engagement.${key}`)}</dt>
            <dd className="text-[1.75rem] font-bold leading-none tabular-nums text-white">{number(stats?.engagement[key])}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function SourcesPanel({ stats }: { stats: ListenStats | null }) {
  const { t } = useTranslation();
  return (
    <Panel title={t('artistStats.sources.title')} aside={t('artistStats.sources.unit')}>
      {stats?.listens?.total ? (
        <ul className="flex flex-col gap-3">
          {stats.sources.map((row) => (
            <Meter key={row.source} label={t(`artistStats.sources.items.${row.source}`, t('artistStats.sources.items.unknown'))} value={row.listens} total={stats.listens!.total} />
          ))}
        </ul>
      ) : (
        <Empty>{t('artistStats.sources.none')}</Empty>
      )}
    </Panel>
  );
}

interface TrackRowProps { title: string; detail: string; cover?: string }

export function TrackRow({ title, detail, cover }: TrackRowProps) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/10 text-[#C4C4C4]">
        {cover ? <img src={cover} alt="" className="size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} /> : <Music className="size-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0">
        <b className="block truncate text-white">{title}</b>
        <span className="block text-[0.8125rem] text-[#C4C4C4]">{detail}</span>
      </span>
    </li>
  );
}

export function TopSongsPanel({ stats, limit = 5, title }: { stats: ListenStats | null; limit?: number; title: string }) {
  const { t } = useTranslation();
  return (
    <Panel title={title}>
      {stats?.topSongs.length ? (
        <ol className="flex flex-col gap-3.5">
          {stats.topSongs.slice(0, limit).map((song) => (
            <TrackRow key={song.id} title={song.title} cover={song.coverPhotoUrl} detail={t('artistStats.songListens', { count: song.listens })} />
          ))}
        </ol>
      ) : (
        <Empty>{t('artistStats.topSongs.none')}</Empty>
      )}
    </Panel>
  );
}

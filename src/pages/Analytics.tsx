import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { CitiesPanel, EngagementPanel, Kpi, KpiGrid, ListenChart, Panel, PeriodPicker, SourcesPanel, StatsNotice, TopSongsPanel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { useCatalogSummary, useListenStats } from '@/hooks/use-listen-stats';
import { changePercent } from '@/lib/listen-stats';

const Analytics = () => {
  const { t } = useTranslation();
  const number = useNumber();
  const { period, setPeriod, state, stats } = useListenStats();
  const { data: catalog } = useCatalogSummary();
  const change = stats?.listens ? changePercent(stats.listens.total, stats.listens.previousTotal) : null;

  return (
    <DashboardPage title={t('analyticsPage.header.title')}>
      <PeriodPicker value={period} onChange={setPeriod} />
      <StatsNotice state={state} stats={stats} />
      <KpiGrid label={t('artistStats.kpi.label')}>
        <Kpi label={t('artistStats.kpi.listens')} value={number(stats?.listens?.total)} hint={t('artistStats.kpi.allTime', { total: number(stats?.allTime.listens ?? catalog?.listens) })} />
        <Kpi label={t('artistStats.kpi.listeners')} value={number(stats?.listeners?.total)} hint={t('artistStats.kpi.listenersHint')} />
        <Kpi label={t('artistStats.kpi.change')} value={change === null ? '—' : `${change > 0 ? '+' : ''}${number(change)}`} unit={change === null ? undefined : '%'} hint={t('artistStats.kpi.changeHint')} />
        <Kpi highlight label={t('artistStats.kpi.fromShorts')} value={number(stats?.listens?.fromShorts)} hint={t('artistStats.kpi.fromShortsHint')} />
        <Kpi label={t('artistStats.kpi.songs')} value={number(stats?.allTime.songsOnline)} hint={t('artistStats.kpi.songsHint', { total: number(stats?.allTime.songs ?? catalog?.songs) })} />
        <Kpi label={t('artistStats.kpi.revenue')} value="—" unit="FCFA" hint={t('artistStats.kpi.revenueHint')} />
      </KpiGrid>
      <Panel title={t('artistStats.chart.title')} aside={t(`artistStats.chart.per.${stats?.granularity ?? 'day'}`)}>
        <ListenChart stats={stats} mode="listens" />
      </Panel>
      <div className="grid gap-4 xl:grid-cols-2">
        <TopSongsPanel stats={stats} title={t('artistStats.topSongs.title')} />
        <SourcesPanel stats={stats} />
        <CitiesPanel stats={stats} />
        <EngagementPanel stats={stats} />
      </div>
    </DashboardPage>
  );
};

export default Analytics;

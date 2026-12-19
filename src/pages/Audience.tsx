import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { CitiesPanel, ListenChart, Kpi, KpiGrid, Panel, PeriodPicker, StatsNotice, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { useListenStats } from '@/hooks/use-listen-stats';

const Audience = () => {
  const { t } = useTranslation();
  const number = useNumber();
  const { period, setPeriod, state, stats } = useListenStats();

  return (
    <DashboardPage title={t('audiencePage.header.title')}>
      <PeriodPicker value={period} onChange={setPeriod} />
      <StatsNotice state={state} stats={stats} />
      <KpiGrid label={t('artistStats.kpi.label')}>
        <Kpi label={t('artistStats.kpi.listeners')} value={number(stats?.listeners?.total)} hint={t('artistStats.kpi.listenersHint')} />
        <Kpi label={t('artistStats.kpi.new')} value={number(stats?.listeners?.new)} hint={t('artistStats.kpi.newHint')} />
        <Kpi label={t('artistStats.kpi.loyal')} value={number(stats?.listeners?.loyal)} hint={t('artistStats.kpi.loyalHint')} />
        <Kpi label={t('artistStats.kpi.followers')} value={number(stats?.allTime.followers)} hint={t('artistStats.kpi.followersHint')} />
      </KpiGrid>
      <Panel title={t('artistStats.chart.listenersTitle')} aside={t(`artistStats.chart.per.${stats?.granularity ?? 'day'}`)}>
        <ListenChart stats={stats} mode="listeners" />
      </Panel>
      <CitiesPanel stats={stats} />
    </DashboardPage>
  );
};

export default Audience;

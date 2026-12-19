import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Upload } from 'lucide-react';
import artistProfile from '@/assets/images/artist-profile.jpg';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { ProfilePhotoUploader } from '@/components/dashboard-components/ProfilePhotoUploader';
import { CitiesPanel, ListenChart, Kpi, KpiGrid, Panel, PeriodPicker, StatsNotice, TopSongsPanel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { RecentReleases } from '@/components/dashboard-components/RecentReleases';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/contexts/AuthContext';
import { useCatalogSummary, useListenStats } from '@/hooks/use-listen-stats';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const number = useNumber();
  const { period, setPeriod, state, stats } = useListenStats();
  const { data: catalog } = useCatalogSummary();
  const name = user?.stageName || user?.fullName || t('dashboardHome.welcome.defaultName');

  return (
    <DashboardPage title={t('dashboardHome.header.title')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProfilePhotoUploader fallbackSrc={artistProfile} />
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#FF5A50]">{t('dashboardHome.welcome.eyebrow')}</p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[2rem]">{t('dashboardHome.welcome.title', { name })}</h1>
          </div>
        </div>
        <Link to={ROUTES.UPLOAD} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-strong px-5 text-[0.9375rem] font-bold text-white hover:bg-[hsl(0_100%_33%)]">
          <Upload className="size-4" aria-hidden="true" />
          {t('dashboardHome.upload')}
        </Link>
      </div>

      <PeriodPicker value={period} onChange={setPeriod} />
      <StatsNotice state={state} stats={stats} />

      <KpiGrid label={t('artistStats.kpi.label')}>
        <Kpi label={t('artistStats.kpi.listens')} value={number(stats?.listens?.total)} hint={t('artistStats.kpi.allTime', { total: number(stats?.allTime.listens ?? catalog?.listens) })} />
        <Kpi label={t('artistStats.kpi.listeners')} value={number(stats?.listeners?.total)} hint={t('artistStats.kpi.listenersHint')} />
        <Kpi highlight label={t('artistStats.kpi.fromShorts')} value={number(stats?.listens?.fromShorts)} hint={t('artistStats.kpi.fromShortsHint')} />
        <Kpi label={t('artistStats.kpi.shorts')} value={number(stats?.shortsOnMySongsInPeriod)} hint={t('artistStats.kpi.shortsHint')} />
        <Kpi label={t('artistStats.kpi.revenue')} value="—" unit="FCFA" hint={t('artistStats.kpi.revenueHint')} />
      </KpiGrid>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={t('artistStats.chart.title')} aside={t(`artistStats.chart.per.${stats?.granularity ?? 'day'}`)}>
          <ListenChart stats={stats} mode="listens" />
        </Panel>
        <TopSongsPanel stats={stats} limit={3} title={t('artistStats.topSongs.current')} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <RecentReleases songs={catalog?.latest} />
        <CitiesPanel stats={stats} />
      </div>
    </DashboardPage>
  );
};

export default Dashboard;

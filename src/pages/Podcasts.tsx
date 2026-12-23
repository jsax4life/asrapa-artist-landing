import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import PodcastStudio from '@/components/podcasts/PodcastStudio';

/** « Podcasts et sketchs » : toutes les émissions du créateur. Le même espace s'ouvre depuis « Téléverser ». */
export default function Podcasts() {
  const { t } = useTranslation();
  return (
    <DashboardPage title={t('podcasts.pageTitle')}>
      <PodcastStudio />
    </DashboardPage>
  );
}

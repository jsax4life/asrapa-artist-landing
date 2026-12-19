import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import { Empty, Panel } from '@/components/dashboard-components/ListenStatsParts';

/** Aucun événement n'est encore enregistré côté serveur : on ne montre rien d'inventé. */
const Events = () => {
  const { t } = useTranslation();
  return (
    <DashboardPage title={t('eventsPage.header.title')}>
      <Panel title={t('eventsPage.list.title')}>
        <Empty>{t('eventsPage.list.empty')}</Empty>
      </Panel>
    </DashboardPage>
  );
};

export default Events;

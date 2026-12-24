import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import CardStudio from '@/components/prepaid/CardStudio';

/** « AsraPa prépayée » : la carte de l'artiste. Absente du menu tant que le serveur ne l'a pas ouverte. */
export default function PrepaidCard() {
  const { t } = useTranslation();
  return (
    <DashboardPage title={t('prepaid.title')}>
      <CardStudio />
    </DashboardPage>
  );
}

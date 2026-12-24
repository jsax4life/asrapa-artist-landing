import { useTranslation } from 'react-i18next';
import { DashboardPage } from '@/components/dashboard-components/DashboardPage';
import ShopStudio from '@/components/shop/ShopStudio';

/** « Ma boutique » : absente du menu tant que le serveur ne l'a pas ouverte. */
export default function MyShop() {
  const { t } = useTranslation();
  return (
    <DashboardPage title={t('shop.title')}>
      <ShopStudio />
    </DashboardPage>
  );
}

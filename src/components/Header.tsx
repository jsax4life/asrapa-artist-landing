import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/constants/routes';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { btnRed, btnRedSmall, container } from '@/components/site/styles';
import logo from '../assets/images/asrapa-logo-white.png';

type NavItem = { labelKey: string; to: string; hash?: string };

const NAV_ITEMS: NavItem[] = [
  { labelKey: 'site.nav.pricing', to: ROUTES.PRICES },
  { labelKey: 'site.nav.howItWorks', to: ROUTES.HOME, hash: 'fonctionnement' },
  { labelKey: 'site.nav.artistGuide', to: ROUTES.ARTIST_GUIDE },
  { labelKey: 'site.nav.about', to: ROUTES.ABOUT_US },
  { labelKey: 'site.nav.advertising', to: ROUTES.ADVERTISING },
];

const desktopLink =
  'rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-text-2 no-underline transition-colors hover:bg-surface-2 hover:text-white aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_-2px_0_hsl(var(--primary))]';
const mobileLink =
  'block border-b border-line px-1 py-3.5 text-lg font-medium text-white no-underline aria-[current=page]:text-primary';

const Header = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Ferme le menu mobile à chaque changement de page ou d'ancre.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  const renderLink = (item: NavItem, className: string) =>
    item.hash ? (
      <Link key={item.labelKey} to={{ pathname: item.to, hash: `#${item.hash}` }} className={className}>
        {t(item.labelKey)}
      </Link>
    ) : (
      <NavLink key={item.labelKey} to={item.to} end className={className}>
        {t(item.labelKey)}
      </NavLink>
    );

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-black/90 backdrop-blur-md">
      <div className={`${container} flex h-[68px] items-center gap-4`}>
        <Link to={ROUTES.HOME} className="flex shrink-0 items-center" aria-label={t('site.nav.home')}>
          <img src={logo} alt={t('brand')} className="h-[46px] w-auto" />
        </Link>

        <nav className="ml-6 hidden gap-1 lg:flex" aria-label={t('site.nav.main')}>
          {NAV_ITEMS.map((item) => renderLink(item, desktopLink))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>
          <NavLink
            to={ROUTES.RADIO}
            className="hidden px-3 py-2 text-[0.9375rem] font-medium text-text-2 no-underline hover:text-white xl:inline-block"
          >
            {t('site.nav.radio')}
          </NavLink>
          <NavLink
            to={ROUTES.LOGIN}
            className="hidden px-3 py-2 text-[0.9375rem] font-medium text-white no-underline hover:underline lg:inline-block"
          >
            {t('site.nav.login')}
          </NavLink>
          <Link to={ROUTES.REGISTRATION} className={`${btnRedSmall} max-[359px]:hidden`}>
            {t('site.nav.signup')}
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-[10px] border border-line text-white lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? t('site.nav.closeMenu') : t('site.nav.openMenu')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-[22px]" /> : <Menu className="size-[22px]" />}
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        className={`${open ? 'block' : 'hidden'} border-t border-line bg-black px-4 pb-6 pt-3 lg:hidden`}
      >
        {NAV_ITEMS.map((item) => renderLink(item, mobileLink))}
        <NavLink to={ROUTES.LOGIN} className={mobileLink}>
          {t('site.nav.login')}
        </NavLink>
        <NavLink to={ROUTES.RADIO} className={mobileLink}>
          {t('site.nav.radio')}
        </NavLink>
        <div className="pt-4">
          <LanguageSwitcher variant="compact" />
        </div>
        <Link to={ROUTES.REGISTRATION} className={`${btnRed} mt-4 w-full`}>
          {t('site.nav.signupArtist')}
        </Link>
      </div>
    </header>
  );
};

export default Header;

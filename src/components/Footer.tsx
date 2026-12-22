import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Facebook, Instagram, MessageCircle } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { FACEBOOK_URL, INSTAGRAM_URL, WHATSAPP_URL } from '@/config/app';
import StoreBadges from '@/components/site/StoreBadges';
import { container } from '@/components/site/styles';
import asraPaLogo from '@/assets/images/asrapa-logo-white.png';

const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;

type FooterLink = { labelKey: string; to?: string; href?: string };

const COLUMNS: { titleKey: string; links: FooterLink[] }[] = [
  {
    titleKey: 'site.footer.artists',
    links: [
      { labelKey: 'site.nav.signup', to: ROUTES.REGISTRATION },
      { labelKey: 'site.nav.login', to: ROUTES.LOGIN },
      { labelKey: 'site.nav.pricing', to: ROUTES.PRICES },
      { labelKey: 'site.nav.artistGuide', to: ROUTES.ARTIST_GUIDE },
    ],
  },
  {
    titleKey: 'site.footer.company',
    links: [
      { labelKey: 'site.nav.about', to: ROUTES.ABOUT_US },
      { labelKey: 'site.nav.advertising', to: ROUTES.ADVERTISING },
      { labelKey: 'site.nav.radio', to: ROUTES.RADIO },
      { labelKey: 'site.footer.terms', to: ROUTES.TERMS },
    ],
  },
  {
    titleKey: 'site.footer.support',
    links: [
      { labelKey: 'site.footer.faq', to: `${ROUTES.HOME}#faq` },
      { labelKey: 'site.footer.whatsapp', href: WHATSAPP_URL },
    ],
  },
];

const linkClass = 'inline-block py-1.5 text-text-2 no-underline hover:text-white';
const socialClass = 'grid size-11 place-items-center rounded-full border border-[#3A3A3A] text-white hover:border-white';

const Footer = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-[72px] border-t border-line bg-surface pb-8 pt-14">
      <div className={container}>
        <div className="grid gap-9 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <img src={asraPaLogo} alt={t('brand')} className="h-14 w-auto" />
            <p className="mt-4 font-display text-xl font-extrabold [font-stretch:112%]">{t('site.footer.signature')}</p>
            <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-text-2">{t('site.footer.tagline')}</p>
            <div className="mt-4 flex gap-2">
              <a href={FACEBOOK_URL} {...EXTERNAL} className={socialClass} aria-label={t('site.footer.facebookAria')}>
                <Facebook className="size-5" />
              </a>
              <a href={INSTAGRAM_URL} {...EXTERNAL} className={socialClass} aria-label={t('site.footer.instagramAria')}>
                <Instagram className="size-5" />
              </a>
              <a href={WHATSAPP_URL} {...EXTERNAL} className={socialClass} aria-label={t('site.footer.whatsappAria')}>
                <MessageCircle className="size-5" />
              </a>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3">
              {COLUMNS.map((column) => (
                <div key={column.titleKey}>
                  <h4 className="mb-3 text-[0.8125rem] uppercase tracking-[0.12em] text-text-3">{t(column.titleKey)}</h4>
                  <ul className="grid gap-1">
                    {column.links.map((link) => (
                      <li key={link.labelKey}>
                        {link.href ? (
                          <a href={link.href} {...EXTERNAL} className={linkClass}>
                            {t(link.labelKey)}
                          </a>
                        ) : (
                          <Link to={link.to!} className={linkClass}>
                            {t(link.labelKey)}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <StoreBadges className="mt-5" />
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-6 text-sm text-text-3">
          {t('site.footer.rights', { year: String(year) })}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

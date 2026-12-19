import React from 'react';
import { useTranslation } from 'react-i18next';
import { APP_PUBLIEE, APP_STORE_URL, PLAY_STORE_URL } from '@/config/app';

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-[22px]" aria-hidden="true">
    <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.9a4.8 4.8 0 0 0-4 2.5c-1.8 3-.5 7.5 1.2 10 .8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8 2.2-1.2 3-2.4a10 10 0 0 0 1.3-2.8 4.3 4.3 0 0 1-2.6-4.1zM14 5.3A4.3 4.3 0 0 0 15 2a4.4 4.4 0 0 0-2.9 1.5 4.1 4.1 0 0 0-1 3.1A3.6 3.6 0 0 0 14 5.3z" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-[22px]" aria-hidden="true">
    <path d="M4 3.5v17a1 1 0 0 0 1.5.9l14.6-8.5a1 1 0 0 0 0-1.8L5.5 2.6A1 1 0 0 0 4 3.5z" />
  </svg>
);

const badge =
  'inline-flex min-h-12 items-center gap-2.5 rounded-xl border border-[#3A3A3A] bg-black px-3.5 py-1.5 no-underline hover:border-white';

/** Badges App Store / Google Play. Masqués tant que l'application n'est pas publiée (APP_PUBLIEE). */
const StoreBadges: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useTranslation();
  if (!APP_PUBLIEE) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a className={badge} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
        <AppleIcon />
        <span>
          <small className="block text-[0.6875rem] leading-tight text-text-3">{t('site.footer.appStoreSmall')}</small>
          <b className="block text-[0.9375rem] leading-tight">{t('site.footer.appStore')}</b>
        </span>
      </a>
      <a className={badge} href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
        <PlayIcon />
        <span>
          <small className="block text-[0.6875rem] leading-tight text-text-3">{t('site.footer.playStoreSmall')}</small>
          <b className="block text-[0.9375rem] leading-tight">{t('site.footer.playStore')}</b>
        </span>
      </a>
    </div>
  );
};

export default StoreBadges;

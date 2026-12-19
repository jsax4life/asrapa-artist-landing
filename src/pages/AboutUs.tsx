import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import QRCodeSection from '@/components/QRCodeSection';
import { ROUTES } from '@/constants/routes';
import { APP_PUBLIEE, getStoreUrl } from '@/config/app';
import { btnRed, container } from '@/components/site/styles';
import { formatNombre, useLandingStats } from '@/hooks/use-landing-data';
import artistPageHero from '@/assets/images/artist-page-hero.jpg';

/*
 * À propos, version « page de marque » : 4 sections, textes repris de sources existantes
 * (signature de marque, about.highlight, articleGuidePage.article4, premium.*), chiffres en direct.
 */

const block = 'py-[clamp(96px,16vw,200px)]';
const label = 'text-[0.8125rem] font-bold uppercase tracking-[0.2em] text-text-3';

const STATS = [
  { key: 'songs', labelKey: 'site.about.songs' },
  { key: 'artists', labelKey: 'site.about.artists' },
  { key: 'cities', labelKey: 'site.about.cities' },
] as const;

/** Titres, artistes, villes (sans les auditeurs). « — » au chargement, section masquée en cas d'erreur. */
const LiveFigures = () => {
  const { t, i18n } = useTranslation();
  const stats = useLandingStats();
  if (stats.isError) return null;

  return (
    <section className={`${block} border-t border-line`} aria-labelledby="titre-chiffres" aria-busy={stats.isLoading}>
      <div className={container}>
        <h2 id="titre-chiffres" className={label}>
          {t('site.about.statsTitle')}
        </h2>
        <dl className="mt-10 grid gap-12 min-[900px]:grid-cols-3 min-[900px]:gap-10">
          {STATS.map((stat) => (
            <div key={stat.key} className="flex flex-col-reverse border-t border-line pt-5">
              <dt className="mt-2 text-base text-text-2">{t(stat.labelKey)}</dt>
              <dd className="m-0 font-display text-[clamp(4.5rem,18vw,9rem)] font-black leading-[0.9] tracking-[-0.03em] tabular-nums [font-stretch:112%]">
                {stats.data ? formatNombre(stats.data[stat.key], i18n.language) : '—'}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-text-3">
          <i className="size-[7px] rounded-full bg-primary" aria-hidden="true" />
          {t('site.about.live')}
        </p>
      </div>
    </section>
  );
};

const AboutUs = () => {
  const { t } = useTranslation();
  const article4 = t('articleGuidePage.article4.body', { returnObjects: true }) as string[];

  return (
    <div className="bg-black text-white">
      <section className="relative flex min-h-[calc(100svh-68px)] items-end overflow-hidden bg-black">
        <img
          src={artistPageHero}
          alt={t('about.heroImageAlt')}
          className="absolute inset-0 size-full object-cover object-[30%_40%] [filter:grayscale(1)_contrast(1.05)]"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,#000_0%,rgba(0,0,0,.72)_38%,rgba(0,0,0,.25)_72%,rgba(0,0,0,.6)_100%)]"
          aria-hidden="true"
        />
        <div className={`${container} relative pb-[clamp(48px,10vh,120px)]`}>
          <h1 className="max-w-[9ch] font-display text-[clamp(3.25rem,15vw,10rem)] font-black leading-[0.92] tracking-[-0.03em]">
            {t('site.about.signature')}
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-[clamp(20px,3vh,32px)] max-w-[34ch] text-[clamp(1.0625rem,2.4vw,1.375rem)] text-[#E6E6E6]">
            {t('about.highlight')}
          </p>
        </div>
      </section>

      <section className={block} aria-labelledby="titre-mission">
        <div className={container}>
          <h2 id="titre-mission" className={label}>
            {t('site.about.missionTitle')}
          </h2>
          <div className="mt-8 max-w-[24ch] space-y-[0.8em] font-display text-[clamp(1.625rem,4.6vw,3.25rem)] font-bold leading-[1.15] tracking-[-0.01em] [font-stretch:108%]">
            <p>{article4[0]}</p>
            <p>
              <span className="whitespace-nowrap text-primary">{t('site.about.mission2Value')}</span>{' '}
              {t('site.about.mission2Rest')}
            </p>
            <p>{t('site.about.mission3')}</p>
          </div>
        </div>
      </section>

      <LiveFigures />

      <QRCodeSection />

      <section className={`${block} border-t border-line text-center`} aria-labelledby="titre-fin">
        <div className={container}>
          <p className={label}>{t('premium.artistCtaEyebrow')}</p>
          <h2
            id="titre-fin"
            className="mx-auto mt-5 max-w-[14ch] font-display text-[clamp(2.5rem,9vw,6rem)] font-black leading-[0.98] tracking-[-0.02em]"
          >
            {t('premium.artistCtaTitle')}
          </h2>
          <Link to={ROUTES.REGISTRATION} className={`${btnRed} mt-12`}>
            {t('pricesPage.createAccountCta')}
          </Link>
          {APP_PUBLIEE ? (
            <button
              type="button"
              className="mx-auto mt-7 block text-[0.9375rem] text-text-3 underline underline-offset-4 hover:text-white"
              aria-label={t('about.downloadAppAria', { brand: t('brand') })}
              onClick={() => window.open(getStoreUrl(), '_blank', 'noopener,noreferrer')}
            >
              {t('common.downloadApp')}
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default AboutUs;

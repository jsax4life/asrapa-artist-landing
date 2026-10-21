import React from 'react';
import { useTranslation } from 'react-i18next';
import artistGuideHero from '@/assets/images/artist-guide-hero.jpg';
import { container } from '@/components/site/styles';

/** En-tête du Guide de l'artiste : photo plein cadre, titre en très grand. */
const Hero = () => {
  const { t } = useTranslation();

  return (
    <section className="relative flex min-h-[420px] items-end overflow-hidden lg:min-h-[560px]">
      <img
        src={artistGuideHero}
        alt={t('articleGuidePage.heroImageAlt')}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(to_top,#000_0%,rgba(0,0,0,.55)_45%,rgba(0,0,0,.15)_100%)]"
        aria-hidden="true"
      />
      <div className={`${container} relative pb-14 lg:pb-20`}>
        <h1 className="max-w-[14ch] font-display text-[clamp(2.75rem,11vw,5.5rem)] font-black leading-[1.02] text-white">
          {t('artistGuide.title')}
        </h1>
      </div>
    </section>
  );
};

export default Hero;

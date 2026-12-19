import React from 'react';
import { useTranslation } from 'react-i18next';
import { container, eyebrow, section, sectionTitle } from '@/components/site/styles';
import ramajiPhoto from '@/assets/images/testimonial-ramaji.jpg';
import rockyPhoto from '@/assets/images/testimonial-rocky.jpg';
import ghisBeatPhoto from '@/assets/images/testimonial-ghis-beat.jpg';
import deboraPhoto from '@/assets/images/testimonial-debora.jpg';

/** Témoignages : citations toujours visibles (plus de dépendance au survol, lisibles au toucher). */
export const CommunitySection: React.FC = () => {
  const { t } = useTranslation();

  const artists = [
    { id: 'ramaji', name: 'Ramaji', photo: ramajiPhoto, wide: true },
    { id: 'rocky', name: 'Rocky La Citadelle', photo: rockyPhoto, wide: false },
    { id: 'ghisBeat', name: 'Ghis Beat', photo: ghisBeatPhoto, wide: false },
    { id: 'debora', name: 'Debora Edih Ngaba', photo: deboraPhoto, wide: true },
  ];

  return (
    <section className={`${section} border-y border-line bg-surface`} aria-labelledby="titre-temoignages">
      <div className={container}>
        <p className={eyebrow}>{t('site.home.testimonials.eyebrow')}</p>
        <h2 id="titre-temoignages" className={sectionTitle}>
          {t('community.title')}
        </h2>
        <div className="mt-10 grid gap-3 md:grid-cols-2 md:gap-4" role="region" aria-label={t('community.showcaseAria')}>
          {artists.map((artist) => (
            <figure
              key={artist.id}
              className={`m-0 flex flex-col gap-5 rounded-2xl border border-line bg-black p-6 ${artist.wide ? 'min-[1100px]:col-span-2' : ''}`}
            >
              <blockquote
                className={`m-0 leading-relaxed ${artist.wide ? 'text-[1.0625rem] min-[1100px]:text-xl' : 'text-[1.0625rem]'}`}
              >
                <span className="font-bold text-primary" aria-hidden="true">«&nbsp;</span>
                {t(`community.artists.${artist.id}.quote`)}
                <span className="font-bold text-primary" aria-hidden="true">&nbsp;»</span>
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3">
                <img
                  src={artist.photo}
                  alt={t(`community.artists.${artist.id}.imageAlt`)}
                  className="size-[52px] flex-none rounded-full bg-surface-2 object-cover"
                  loading="lazy"
                />
                <span>
                  <b className="block">{artist.name}</b>
                  <small className="text-xs font-bold uppercase tracking-[0.1em] text-primary">
                    {t(`community.artists.${artist.id}.role`)}
                  </small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

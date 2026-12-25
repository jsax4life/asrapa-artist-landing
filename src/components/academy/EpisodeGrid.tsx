import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import EpisodeCard from './EpisodeCard';
import { container, sectionTitle } from '@/components/site/styles';
import { AcademyVideos, EPISODES, loadVideos } from '@/lib/academy';

/** Les épisodes d'AsraPa Academy. Une ancre #episode-N ouvre directement l'épisode. */
const EpisodeGrid = () => {
  const { t } = useTranslation();
  const { hash } = useLocation();
  const [videos, setVideos] = useState<AcademyVideos>({});

  useEffect(() => {
    void loadVideos().then(setVideos);
  }, []);

  return (
    <section className={container}>
      <h2 className={sectionTitle}>{t('academy.episodesTitle')}</h2>
      <div className="grid gap-4 pb-16 pt-8 min-[700px]:grid-cols-2 min-[700px]:gap-5 min-[1100px]:grid-cols-3">
        {EPISODES.map((number) => (
          <EpisodeCard
            key={number}
            number={number}
            video={videos[`ep${number}`]}
            defaultOpen={hash === `#episode-${number}`}
          />
        ))}
      </div>
    </section>
  );
};

export default EpisodeGrid;

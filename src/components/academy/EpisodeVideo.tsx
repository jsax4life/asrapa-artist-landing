import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AcademyVideo } from '@/lib/academy';

interface EpisodeVideoProps {
  number: number;
  video: AcademyVideo;
  poster?: string;
}

/** Vidéo verticale de l'épisode. Rien ne se charge avant l'appui sur lecture. */
const EpisodeVideo = ({ number, video, poster }: EpisodeVideoProps) => {
  const { t, i18n } = useTranslation();
  const [failed, setFailed] = useState(false);
  const size = video.megabytes.toLocaleString(i18n.language);

  if (failed) return <p role="alert">{t('academy.videoFailed')}</p>;

  return (
    <figure>
      <video
        src={video.url}
        poster={poster}
        controls
        playsInline
        preload="none"
        aria-label={t('academy.videoLabel', { number })}
        onError={() => setFailed(true)}
        className="mx-auto aspect-[9/16] max-h-[60vh] rounded-xl border border-line bg-black"
      />
      <figcaption className="mt-2 text-center text-sm text-text-2">
        {t('academy.videoSize', { length: video.length, size })}
      </figcaption>
    </figure>
  );
};

export default EpisodeVideo;

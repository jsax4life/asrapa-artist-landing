import React from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { card } from '@/components/site/styles';
import { AcademyVideo } from '@/lib/academy';
import EpisodeVideo from './EpisodeVideo';
import GuideReader from './GuideReader';

const COVERS = import.meta.glob<string>('@/assets/images/academy/*.jpg', { eager: true, import: 'default' });

const coverOf = (number: number) =>
  Object.entries(COVERS).find(([path]) => path.endsWith(`/ep${String(number).padStart(2, '0')}.jpg`))?.[1];

interface EpisodeCardProps {
  number: number;
  video?: AcademyVideo;
  defaultOpen: boolean;
}

/** Un épisode : toute la carte ouvre le texte, avec la vidéo quand elle existe. */
const EpisodeCard = ({ number, video, defaultOpen }: EpisodeCardProps) => {
  const { t } = useTranslation();
  const cover = coverOf(number);
  const title = t(`academy.episodes.ep${number}.title`);
  const body = t(`academy.episodes.ep${number}.body`, { returnObjects: true }) as string[];

  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          id={`episode-${number}`}
          className={`${card} flex scroll-mt-24 items-center gap-4 overflow-hidden pr-4 text-left transition-colors hover:border-white/40 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-white`}
        >
          <img src={cover} alt="" loading="lazy" className="min-h-28 w-28 shrink-0 self-stretch object-cover" />
          <span className="flex-1 py-3">
            <span className="block text-sm text-text-2">{t('academy.episode', { number })}</span>
            <span className="mt-1 block font-display text-lg font-extrabold leading-tight">{title}</span>
            {video && (
              <span className="mt-2 flex items-center gap-1.5 text-sm text-text-2">
                <Play className="size-3.5 fill-primary text-primary" aria-hidden="true" />
                {t('academy.withVideo', { length: video.length })}
              </span>
            )}
          </span>
          <ChevronRight className="size-5 shrink-0 text-text-2" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <GuideReader title={title}>
        {video && <EpisodeVideo number={number} video={video} poster={cover} />}
        {body.map((paragraph, i) => (
          <p key={i} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </GuideReader>
    </Dialog>
  );
};

export default EpisodeCard;

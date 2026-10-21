import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { btnRedSmall } from '@/components/site/styles';

interface ArticleCardProps {
  id: string;
  image: string;
  title: string;
  description: string;
  body?: string[];
  defaultOpen?: boolean;
}

/** Carte d'article du Guide ; l'article complet s'ouvre dans une fenêtre de lecture sombre. */
const ArticleCard: React.FC<ArticleCardProps> = ({ id, image, title, description, body = [], defaultOpen = false }) => {
  const { t } = useTranslation();
  return (
    <Dialog defaultOpen={defaultOpen}>
      <article id={id} className="flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="aspect-[16/10] overflow-hidden bg-surface-2">
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 hover:scale-[1.04]"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
          <h3 className="font-display text-xl font-extrabold leading-tight">{title}</h3>
          <p className="text-[0.9375rem] text-text-2">{description}</p>
          <DialogTrigger asChild>
            <button
              type="button"
              className={`${btnRedSmall} mt-auto self-start`}
              aria-label={t('articleGuidePage.readArticle', { title })}
            >
              {t('articleGuidePage.readMore')}
            </button>
          </DialogTrigger>
        </div>
      </article>
      <DialogContent
        closeLabel={t('site.guide.close')}
        className="max-h-[85vh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-[20px] border-line bg-surface text-white"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-left font-display text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight text-white">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-[1.0625rem] leading-relaxed text-[#DADADA]">
          {body.length > 0 ? body.map((paragraph, i) => <p key={i}>{paragraph}</p>) : <p>{description}</p>}
        </div>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.15em] text-primary">{t('articleGuidePage.tagline')}</p>
      </DialogContent>
    </Dialog>
  );
};

export default ArticleCard;

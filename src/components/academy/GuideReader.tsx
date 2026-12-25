import React from 'react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** Fenêtre de lecture sombre, commune aux épisodes et aux articles d'AsraPa Academy. */
const GuideReader = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const { t } = useTranslation();
  return (
    <DialogContent
      aria-describedby={undefined}
      closeLabel={t('site.guide.close')}
      className="max-h-[85vh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto rounded-[20px] border-line bg-surface text-white"
    >
      <DialogHeader>
        <DialogTitle className="pr-8 text-left font-display text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight text-white">
          {title}
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 text-[1.0625rem] leading-relaxed text-[#DADADA]">{children}</div>
      <p className="mt-2 text-xs font-bold uppercase tracking-[0.15em] text-primary">{t('articleGuidePage.tagline')}</p>
    </DialogContent>
  );
};

export default GuideReader;

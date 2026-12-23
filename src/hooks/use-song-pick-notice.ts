import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/components/ui/use-toast';
import { MAX_ALBUM_SONGS, type PickedSongs } from '@/lib/albumUpload';

/** Dit à l'artiste quelles chansons n'ont pas été prises, et pourquoi. */
export function useSongPickNotice() {
  const { t } = useTranslation();
  const { toast } = useToast();
  return useCallback(
    ({ notAudio, tooHeavy, sameTitle, overLimit }: PickedSongs) => {
      const reasons = [
        overLimit > 0 && t('uploadPage.toast.tooManySongsDescription', { max: MAX_ALBUM_SONGS, count: overLimit }),
        notAudio.length > 0 && t('uploadPage.toast.songsNotAudio', { names: notAudio.join(', ') }),
        tooHeavy.length > 0 && t('uploadPage.toast.songsTooHeavy', { names: tooHeavy.join(', ') }),
        sameTitle.length > 0 && t('uploadPage.toast.songsSameTitle', { names: sameTitle.join(', ') }),
      ].filter(Boolean);
      if (!reasons.length) return;
      toast({
        title: t(overLimit > 0 ? 'uploadPage.toast.tooManySongsTitle' : 'uploadPage.toast.songsIgnoredTitle'),
        description: reasons.join(' '),
        variant: 'destructive',
      });
    },
    [t, toast]
  );
}

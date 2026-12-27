import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api';
import type { Story } from '@/lib/stories';

/** « Vu par » : qui a vu ce statut, du plus récent au plus ancien, avec un cœur pour ceux qui ont aimé. */
export function StoryViewersDialog({ story, onClose }: { story: Story; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const list = useQuery({ queryKey: ['story-viewers', story.id], queryFn: () => api.getStoryViewers(story.id), staleTime: 0, retry: 1 });
  const hour = (iso: string) => new Date(iso).toLocaleTimeString(i18n.language.startsWith('en') ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
  const count = list.data?.count ?? story.viewsCount ?? 0;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[80vh] max-w-md overflow-y-auto rounded-3xl border-white/15 bg-[#141110] text-white">
        <DialogHeader>
          <DialogTitle>{t('stories.viewedBy', { count })}</DialogTitle>
          <DialogDescription className="text-[#C4C4C4]">{t('stories.viewedByHelp')}</DialogDescription>
        </DialogHeader>
        {list.isPending ? (
          <p className="text-sm text-[#C4C4C4]">{t('stories.loading')}</p>
        ) : list.isError ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-[#E0E0E0]">{t('stories.error')}</p>
            <button type="button" onClick={() => void list.refetch()} className="min-h-11 rounded-full border border-white/20 px-5 text-sm hover:border-white/40">{t('stories.retry')}</button>
          </div>
        ) : list.data.viewers.length === 0 ? (
          <p className="text-sm text-[#C4C4C4]">{t('stories.viewedByNobody')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {list.data.viewers.map((person) => (
              <li key={person.id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2A2422] bg-cover bg-center font-bold"
                  style={person.photo ? { backgroundImage: `url("${person.photo}")` } : undefined}
                >
                  {person.photo ? '' : person.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{person.name}</span>
                  <span className="block text-xs text-[#C4C4C4]">{hour(person.viewedAt)}</span>
                </span>
                {person.liked && <Heart className="size-4 fill-primary text-primary" role="img" aria-label={t('stories.liked')} />}
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

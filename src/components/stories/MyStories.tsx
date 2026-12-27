import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Heart, ImagePlus, Play, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Panel } from '@/components/dashboard-components/ListenStatsParts';
import { api } from '@/lib/api';
import { StoryViewersDialog } from './StoryViewersDialog';
import {
  canPublish, emptyDraft, fetchStories, hoursLeft, shrinkPhoto, STORY_COLORS, storyForm,
  type Story, type StoryDraft, type StoryKind,
} from '@/lib/stories';

const KINDS: StoryKind[] = ['text', 'photo', 'vibe'];
const field = 'w-full rounded-2xl border border-white/20 bg-[#141110] px-4 py-3 text-sm text-white placeholder:text-[#9A9A9A]';
const frame = 'relative flex aspect-[9/16] items-center justify-center overflow-hidden rounded-2xl bg-cover bg-center text-center';

function Face({ kind, text, color, image, empty, small }: { kind: StoryKind; text: string; color: number; image: string | null; empty?: string; small?: boolean }) {
  const onImage = kind !== 'text' && image;
  return (
    <div
      className={`${frame} ${small ? 'p-2' : 'p-5'} ${color === 3 || kind !== 'text' ? 'border border-white/15' : ''}`}
      style={onImage ? { backgroundImage: `linear-gradient(#0000 55%, #000c), url("${image}")`, color: '#fff' } : kind === 'text' ? STORY_COLORS[color] : { background: '#1a1818', color: '#C4C4C4' }}
    >
      {kind === 'vibe' && image && <Play className={small ? 'size-6' : 'size-10'} aria-hidden="true" />}
      <span className={`break-words ${small ? 'line-clamp-4 text-xs' : 'text-lg'} font-semibold ${onImage ? 'absolute inset-x-3 bottom-3' : ''}`}>{text || (onImage ? '' : empty)}</span>
    </div>
  );
}

/** « Mon statut », en haut de « Mes titres en Vibes ». Invisible tant que le serveur ne l'a pas ouvert. */
export function MyStories() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const cache = useQueryClient();
  const [draft, setDraft] = useState<StoryDraft>(emptyDraft);
  const [viewing, setViewing] = useState<Story | null>(null);
  const [erasing, setErasing] = useState<Story | null>(null);
  const change = (part: Partial<StoryDraft>) => setDraft((d) => ({ ...d, ...part }));

  const list = useQuery({ queryKey: ['stories', user?.id], queryFn: fetchStories, staleTime: 30 * 1000, retry: 1 });
  const open = Array.isArray(list.data);
  const options = useQuery({ queryKey: ['story-options', user?.id], queryFn: () => api.getStoryOptions(), enabled: open, staleTime: 60 * 1000, retry: 1 });

  const failed = (error: unknown) =>
    toast({ variant: 'destructive', title: error instanceof Error && error.message ? error.message : t('stories.error') });
  const refresh = () => cache.invalidateQueries({ queryKey: ['stories', user?.id] });
  const publish = useMutation({
    mutationFn: () => api.publishStory(storyForm(draft)),
    onSuccess: () => {
      setDraft(emptyDraft);
      toast({ title: t('stories.published') });
      return refresh();
    },
    onError: failed,
  });
  const erase = useMutation({
    mutationFn: (id: string) => api.deleteStory(id),
    onSuccess: () => toast({ title: t('stories.erased') }),
    onError: failed,
    onSettled: () => {
      setErasing(null);
      return refresh();
    },
  });

  const photoUrl = useMemo(() => (draft.photo ? URL.createObjectURL(draft.photo) : null), [draft.photo]);
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);
  const pickPhoto = async (file?: File) => {
    if (!file) return;
    try {
      change({ photo: await shrinkPhoto(file) });
    } catch {
      toast({ variant: 'destructive', title: t('stories.photoError') });
    }
  };

  if (!open) return null;
  const stories = [...(list.data as Story[])].reverse();
  const vibes = options.data?.vibes ?? [];
  const songs = options.data?.songs ?? [];
  const image = draft.kind === 'photo' ? photoUrl : draft.kind === 'vibe' ? vibes.find((v) => v.id === draft.shortId)?.thumbnailUrl ?? null : null;

  return (
    <Panel title={t('stories.title')} aside={t('stories.aside')}>
      <p className="max-w-3xl text-sm leading-relaxed text-[#C4C4C4]">{t('stories.intro')}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_200px]">
        <form className="flex min-w-0 flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (canPublish(draft)) publish.mutate(); }}>
          <div role="group" aria-label={t('stories.kindLabel')} className="flex flex-wrap gap-2">
            {KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={draft.kind === kind}
                onClick={() => change({ kind })}
                className={`min-h-11 rounded-full border px-5 text-sm font-medium ${draft.kind === kind ? 'border-primary bg-primary/15 text-white' : 'border-white/20 text-[#E0E0E0] hover:border-white/40'}`}
              >
                {t(`stories.kind.${kind}`)}
              </button>
            ))}
          </div>

          {draft.kind === 'photo' && (
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-white/30 px-4 text-sm text-white focus-within:border-primary hover:border-white/60">
              <ImagePlus className="size-5" aria-hidden="true" />
              {t(draft.photo ? 'stories.changePhoto' : 'stories.choosePhoto')}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          )}

          {draft.kind === 'vibe' && (vibes.length === 0 ? (
            <p className="text-sm text-[#C4C4C4]">{t('stories.noVibe')}</p>
          ) : (
            <div role="group" aria-label={t('stories.chooseVibe')} className="flex gap-3 overflow-x-auto p-1">
              {vibes.map((vibe, i) => (
                <button
                  key={vibe.id}
                  type="button"
                  aria-pressed={draft.shortId === vibe.id}
                  aria-label={vibe.caption || t('stories.vibeNumber', { number: i + 1 })}
                  onClick={() => change({ shortId: vibe.id })}
                  className={`h-32 w-[72px] shrink-0 rounded-xl bg-[#2A2422] bg-cover bg-center ${draft.shortId === vibe.id ? 'ring-2 ring-primary ring-offset-2 ring-offset-black' : 'opacity-80 hover:opacity-100'}`}
                  style={vibe.thumbnailUrl ? { backgroundImage: `url("${vibe.thumbnailUrl}")` } : undefined}
                />
              ))}
            </div>
          ))}

          <label className="flex flex-col gap-1.5 text-sm text-[#E0E0E0]">
            {t(draft.kind === 'text' ? 'stories.text' : 'stories.textOptional')}
            <textarea rows={2} maxLength={options.data?.textMax ?? 140} value={draft.text} onChange={(e) => change({ text: e.target.value })} className={field} />
          </label>

          {draft.kind === 'text' && (
            <div role="group" aria-label={t('stories.colorLabel')} className="flex gap-3">
              {STORY_COLORS.map((c, i) => (
                <button
                  key={c.background}
                  type="button"
                  aria-pressed={draft.color === i}
                  aria-label={t(`stories.color.${i}`)}
                  onClick={() => change({ color: i })}
                  className={`size-11 rounded-full border border-white/30 ${draft.color === i ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : ''}`}
                  style={{ background: c.background }}
                />
              ))}
            </div>
          )}

          {draft.kind !== 'vibe' && songs.length > 0 && (
            <label className="flex flex-col gap-1.5 text-sm text-[#E0E0E0]">
              {t('stories.song')}
              <select value={draft.songId} onChange={(e) => change({ songId: e.target.value })} className={field}>
                <option value="">{t('stories.noSong')}</option>
                {songs.map((song) => <option key={song.id} value={song.id}>{song.title}</option>)}
              </select>
            </label>
          )}

          <p className="text-xs leading-relaxed text-[#C4C4C4]">{t(draft.kind === 'vibe' ? 'stories.vibeHelp' : 'stories.help', { count: options.data?.perDay ?? 10 })}</p>
          <button
            type="submit"
            disabled={!canPublish(draft) || publish.isPending}
            className="min-h-12 self-start rounded-full bg-primary px-8 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t(publish.isPending ? 'stories.publishing' : 'stories.publish')}
          </button>
        </form>
        <div className="mx-auto w-full max-w-[200px]" aria-hidden="true">
          <Face kind={draft.kind} text={draft.text} color={draft.color} image={image} empty={t(`stories.preview.${draft.kind}`)} />
        </div>
      </div>

      {stories.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
          <h4 className="font-bold text-white">{t('stories.online')}</h4>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-4">
            {stories.map((story) => (
              <li key={story.id} className="flex flex-col gap-2">
                <Face small kind={story.kind} text={story.text} color={story.color} image={story.photoUrl ?? story.short?.thumbnailUrl ?? null} />
                <span className="flex items-center justify-between text-xs text-[#E0E0E0]">
                  <span>{t('stories.left', { count: hoursLeft(story.expiresAt) })}</span>
                  <span className="flex items-center gap-1 tabular-nums"><Heart className="size-3" aria-label={t('stories.likes')} />{story.likesCount}</span>
                </span>
                {story.viewsCount !== undefined && (
                  <button type="button" onClick={() => setViewing(story)} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-semibold text-white hover:border-white/40">
                    <Eye className="size-3.5" aria-hidden="true" />{t('stories.views', { count: story.viewsCount })}
                  </button>
                )}
                {erasing?.id === story.id ? (
                  <span className="flex flex-col gap-1.5">
                    <button type="button" autoFocus disabled={erase.isPending} onClick={() => erase.mutate(story.id)} className="min-h-11 rounded-full bg-primary px-3 text-xs font-bold text-white disabled:opacity-40">{t('stories.confirmErase')}</button>
                    <button type="button" onClick={() => setErasing(null)} className="min-h-11 rounded-full border border-white/20 px-3 text-xs text-white">{t('stories.keep')}</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setErasing(story)} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/20 px-3 text-xs text-white hover:border-white/40">
                    <Trash2 className="size-3.5" aria-hidden="true" />{t('stories.erase')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {viewing && <StoryViewersDialog story={viewing} onClose={() => { setViewing(null); void refresh(); }} />}
    </Panel>
  );
}

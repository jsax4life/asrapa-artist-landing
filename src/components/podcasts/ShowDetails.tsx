import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { btnOutlineSmall } from '@/components/site/styles';
import { Empty, Panel, panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { ErrorText } from '@/components/radio/shared';
import { deleteEpisode, deleteShow, errorText, fetchEpisodes, sendCover, type Episode, type PodcastOptions, type Show } from '@/lib/podcasts';
import { formatDuration } from '@/lib/radio';
import { Cover, CoverPicker } from './Cover';
import EpisodePayment from './EpisodePayment';
import SendEpisode from './SendEpisode';
import ShowForm from './ShowForm';

const STATUS_STYLE: Record<Episode['status'], string> = {
  pending: 'bg-white/10 text-white',
  accepted: 'bg-white text-black',
  published: 'bg-[#8FD6AE]/15 text-[#8FD6AE]',
  rejected: 'bg-primary/15 text-[#FF8A80]',
};

interface Props {
  show: Show;
  options: PodcastOptions;
  onBack: () => void;
  /** Relit les émissions et les épisodes. */
  onChanged: () => Promise<unknown>;
}

export default function ShowDetails({ show, options, onBack, onChanged }: Props) {
  const { t, i18n } = useTranslation();
  const number = useNumber();
  const episodes = useQuery({ queryKey: ['podcasts', 'episodes', show.id], queryFn: () => fetchEpisodes(show.id), retry: 1 });
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [coverError, setCoverError] = useState('');
  const [toDelete, setToDelete] = useState<Show | Episode | null>(null);
  const isShow = toDelete === show;

  const textOf = (e: unknown) => errorText(e, { busy: t('podcasts.busy'), other: t('podcasts.failed') });
  const day = (iso: string) => new Date(iso).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Ndjamena' });

  const changeCover = async (file: File) => {
    setCoverError('');
    setBusy(true);
    try {
      await sendCover(show.id, file);
      await onChanged();
      toast.success(t('podcasts.cover.done'));
    } catch (e) {
      setCoverError(textOf(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await (isShow ? deleteShow(show.id) : deleteEpisode(toDelete.id));
      toast.success(t(isShow ? 'podcasts.delete.showDone' : 'podcasts.delete.episodeDone'));
      if (isShow) onBack();
      await onChanged();
    } catch (e) {
      toast.error(textOf(e));
    } finally {
      setToDelete(null);
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-white hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t('podcasts.back')}
      </button>

      {editing ? (
        <ShowForm
          kind={show.kind}
          show={show}
          options={options}
          onCancel={() => setEditing(false)}
          onSaved={async () => {
            await onChanged();
            setEditing(false);
          }}
        />
      ) : (
        <section className={`${panel} flex flex-wrap items-start gap-5`}>
          <Cover url={show.coverUrl} className="size-32" />
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-2">
            <span className="text-xs text-[#C4C4C4]">{t(`podcasts.kind.${show.kind}`)} · {show.category.name} · {show.language.name}</span>
            <h3 className="break-words text-2xl font-extrabold leading-tight text-white">{show.title}</h3>
            {show.description && <p className="max-w-[70ch] whitespace-pre-line break-words text-sm leading-relaxed text-[#E0E0E0]">{show.description}</p>}
            <p className="text-sm text-[#C4C4C4]">
              {t('podcasts.counts.plays', { count: show.plays, formatted: number(show.plays) })} · {t('podcasts.counts.followers', { count: show.followers, formatted: number(show.followers) })}
            </p>
            {show.status === 'hidden' && <p className="text-sm text-[#FF8A80]">{t('podcasts.hidden')}</p>}
            <ErrorText>{coverError}</ErrorText>
            <div className="mt-1 flex flex-wrap gap-2.5">
              <CoverPicker label={t(show.coverUrl ? 'podcasts.cover.change' : 'podcasts.cover.add')} disabled={busy} onPick={(file) => void changeCover(file)} onProblem={(key) => setCoverError(t(`podcasts.cover.${key}`))} />
              <button type="button" disabled={busy} onClick={() => setEditing(true)} className={btnOutlineSmall}>{t('podcasts.edit')}</button>
              <button type="button" disabled={busy} onClick={() => setToDelete(show)} className={btnOutlineSmall}>{t('podcasts.delete.show')}</button>
            </div>
          </div>
        </section>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-2">
        {show.status === 'active' && (
          <Panel title={t('podcasts.send.heading')}>
            {show.coverUrl ? (
              <>
                <p className="text-sm leading-relaxed text-[#C4C4C4]">{t(options.payment.required ? 'podcasts.send.intro' : 'podcasts.trial.send', { price: number(options.payment.price) })}</p>
                {options.payment.credits > 0 && <p className="text-sm leading-relaxed text-[#8FD6AE]">{t('podcasts.payment.credits', { count: options.payment.credits })}</p>}
                <SendEpisode showId={show.id} maxMegabytes={options.maxAudioMegabytes} onSent={onChanged} />
              </>
            ) : (
              <Empty>{t('podcasts.send.needCover')}</Empty>
            )}
          </Panel>
        )}

        <Panel title={t('podcasts.episodes.title')}>
          {!episodes.data ? (
            <Empty>{t(episodes.isError ? 'podcasts.error.text' : 'podcasts.loading.title')}</Empty>
          ) : episodes.data.length === 0 ? (
            <Empty>{t('podcasts.episodes.none')}</Empty>
          ) : (
            <ul className="flex flex-col divide-y divide-white/10">
              {episodes.data.map((e) => (
                <li key={e.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                    <b className="break-words text-white">{e.title}</b>
                    <span className="text-sm text-[#C4C4C4]">
                      {day(e.publishedAt ?? e.createdAt)} · {formatDuration(e.durationSeconds)}
                      {e.status === 'published' && ` · ${t('podcasts.counts.plays', { count: e.plays, formatted: number(e.plays) })}`}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[e.status]}`}>{t(`podcasts.status.${e.status}`)}</span>
                    {e.status === 'accepted' && <EpisodePayment episode={e} options={options.payment} onChanged={onChanged} />}
                    {e.status === 'rejected' && e.rejectReason && <p className="break-words text-sm text-[#E0E0E0]">{t('podcasts.episodes.reason', { reason: e.rejectReason })}</p>}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setToDelete(e)}
                    aria-label={t('podcasts.delete.episodeNamed', { title: e.title })}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-[#C4C4C4] hover:bg-white/10 hover:text-white disabled:opacity-50"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <AlertDialog open={!!toDelete} onOpenChange={(isOpen) => !isOpen && !busy && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t(isShow ? 'podcasts.delete.showTitle' : 'podcasts.delete.episodeTitle', { title: toDelete?.title })}</AlertDialogTitle>
            <AlertDialogDescription>{t(isShow ? 'podcasts.delete.showText' : 'podcasts.delete.episodeText')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('podcasts.cancel')}</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void remove(); }}>{t('podcasts.delete.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

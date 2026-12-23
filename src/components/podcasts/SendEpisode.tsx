import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { btnRedSmall } from '@/components/site/styles';
import { ErrorText, Field, inputClass } from '@/components/radio/shared';
import { readDuration } from '@/lib/audioUpload';
import { audioProblem, errorText, MAX_EPISODE_SECONDS, sendEpisode } from '@/lib/podcasts';
import { audioType, formatDuration } from '@/lib/radio';

const EMPTY = { title: '', description: '' };

export default function SendEpisode({ showId, maxMegabytes, onSent }: { showId: string; maxMegabytes: number; onSent: () => unknown }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [audio, setAudio] = useState<{ file: File; type: string; seconds: number } | null>(null);
  const [error, setError] = useState('');
  const [percent, setPercent] = useState<number | null>(null);
  const busy = percent !== null;

  // Fermer la page pendant l'envoi perdrait le fichier : le navigateur demande confirmation.
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  const pick = async (file?: File) => {
    setAudio(null);
    setError('');
    if (!file) return;
    const problem = audioProblem(file, maxMegabytes);
    if (problem) return setError(t(`podcasts.send.${problem}`, { max: maxMegabytes }));
    const seconds = await readDuration(file);
    if (!seconds) return setError(t('podcasts.send.fileUnreadable'));
    if (seconds > MAX_EPISODE_SECONDS) return setError(t('podcasts.send.fileTooLong'));
    setAudio({ file, type: audioType(file)!, seconds });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!audio) return setError((current) => current || t('podcasts.send.fileMissing'));
    setPercent(0);
    setError('');
    try {
      await sendEpisode(showId, audio, { title: form.title.trim(), description: form.description.trim() }, setPercent);
      toast.success(t('podcasts.send.done'));
      setForm(EMPTY);
      setAudio(null);
      if (input.current) input.current.value = '';
      await onSent();
    } catch (e) {
      setError(errorText(e, { busy: t('podcasts.busy'), other: t('podcasts.failed') }));
    } finally {
      setPercent(null);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <Field label={t('podcasts.send.title')}>
        <input required maxLength={200} value={form.title} disabled={busy} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
      </Field>
      <Field label={t('podcasts.send.description')}>
        <textarea rows={3} maxLength={4000} value={form.description} disabled={busy} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t('podcasts.send.descriptionPlaceholder')} className={inputClass} />
      </Field>
      <Field label={t('podcasts.send.file')}>
        <input
          ref={input}
          type="file"
          accept=".mp3,.m4a,.aac,audio/mpeg,audio/mp4,audio/aac"
          disabled={busy}
          onChange={(e) => void pick(e.target.files?.[0])}
          className="w-full text-[0.9375rem] font-normal text-[#C4C4C4] file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:font-bold file:text-white"
        />
        <span className="text-sm font-normal text-[#C4C4C4]">
          {audio ? t('podcasts.send.duration', { duration: formatDuration(audio.seconds) }) : t('podcasts.send.fileHelp', { max: maxMegabytes })}
        </span>
      </Field>
      {busy && (
        <div role="status" className="flex flex-col gap-2 text-[0.9375rem] text-white">
          {t('podcasts.send.sending', { percent })}
          <span className="h-2 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
          </span>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={`${btnRedSmall} self-start disabled:opacity-50`}>{t('podcasts.send.submit')}</button>
    </form>
  );
}

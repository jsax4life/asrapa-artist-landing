import { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { btnRed, card } from '@/components/site/styles';
import { audioType, chadDay, formatDuration, getPrograms, MAX_AUDIO_BYTES, RadioProgram, sendEpisode, shiftDay } from '@/lib/radio';
import { ErrorText, Field, inputClass, isExpired, useRadioError } from './shared';

const NEW = '__new';

function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (seconds: number | null) => {
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) && audio.duration > 0 ? Math.round(audio.duration) : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}

export default function RadioSendEpisode({ onExpired, onSent }: { onExpired: () => void; onSent: () => void }) {
  const { t } = useTranslation();
  const errorText = useRadioError();
  const today = chadDay();
  const [programs, setPrograms] = useState<RadioProgram[] | null>(null);
  const [form, setForm] = useState({ programId: '', newName: '', newDescription: '', title: '', description: '', day: today });
  const [days, setDays] = useState<number[]>([]);
  const [audio, setAudio] = useState<{ file: File; type: string; seconds: number } | null>(null);
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState<number | null>(null);

  const fail = (e: unknown) => (isExpired(e) ? onExpired() : setError(errorText(e)));

  useEffect(() => {
    getPrograms().then(setPrograms).catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fermer la page pendant l'envoi perdrait le fichier : le navigateur demande confirmation.
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  if (!programs) return error ? <ErrorText>{error}</ErrorText> : <LoadingSpinner />;

  const set = (field: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value });

  const pick = async (file?: File) => {
    setAudio(null);
    setFileError('');
    if (!file) return;
    const type = audioType(file);
    if (!type) return setFileError(t('radio.form.fileType'));
    if (file.size > MAX_AUDIO_BYTES) return setFileError(t('radio.form.fileSize'));
    const seconds = await readDuration(file);
    if (!seconds) return setFileError(t('radio.form.fileUnreadable'));
    setAudio({ file, type, seconds });
  };

  const isNew = form.programId === NEW;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!audio) return setFileError((current) => current || t('radio.form.fileMissing'));
    setBusy(true);
    setError('');
    try {
      await sendEpisode(
        audio.file,
        audio.type,
        {
          title: form.title.trim(),
          description: form.description.trim(),
          broadcastDay: form.day,
          durationSeconds: audio.seconds,
          ...(isNew
            ? { newProgram: { name: form.newName.trim(), description: form.newDescription.trim(), usualDays: [...days].sort() } }
            : { programId: form.programId }),
        },
        setPercent
      );
      toast.success(t('radio.form.done'));
      onSent();
    } catch (e) {
      fail(e);
      setBusy(false);
      setPercent(null);
    }
  };

  return (
    <form onSubmit={submit} className={`${card} flex max-w-[760px] flex-col gap-5 p-5 md:p-7`}>
      <p className="text-text-2">{t('radio.form.intro')}</p>

      <Field label={t('radio.form.program')}>
        <select required value={form.programId} disabled={busy} onChange={set('programId')} className={inputClass}>
          <option value="">{t('radio.form.choose')}</option>
          {programs.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
          <option value={NEW}>{t('radio.form.newProgram')}</option>
        </select>
      </Field>

      {isNew && (
        <div className="flex flex-col gap-4 rounded-xl border border-line p-4">
          <Field label={t('radio.form.newName')}>
            <input required minLength={2} maxLength={120} value={form.newName} disabled={busy} onChange={set('newName')} className={inputClass} />
          </Field>
          <Field label={t('radio.form.newDescription')}>
            <input maxLength={1000} value={form.newDescription} disabled={busy} onChange={set('newDescription')} className={inputClass} />
          </Field>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[0.9375rem] font-medium">{t('radio.form.usualDays')}</legend>
            <div className="flex flex-wrap gap-2">
              {(t('radio.form.days', { returnObjects: true }) as string[]).map((label, i) => {
                const day = i + 1;
                const on = days.includes(day);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={on}
                    disabled={busy}
                    onClick={() => setDays(on ? days.filter((d) => d !== day) : [...days, day])}
                    className={`min-h-11 rounded-full border-2 px-4 text-[0.9375rem] ${on ? 'border-primary bg-primary/15' : 'border-[#3A3A3A] text-text-2'}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      )}

      <Field label={t('radio.form.titleField')}>
        <input required minLength={2} maxLength={200} value={form.title} disabled={busy} placeholder={t('radio.form.titlePlaceholder')} onChange={set('title')} className={inputClass} />
      </Field>
      <Field label={t('radio.form.description')}>
        <textarea maxLength={2000} rows={3} value={form.description} disabled={busy} placeholder={t('radio.form.descriptionPlaceholder')} onChange={set('description')} className={inputClass} />
      </Field>

      <Field label={t('radio.form.date')}>
        <input type="date" required value={form.day} min={shiftDay(today, -30)} max={today} disabled={busy} onChange={set('day')} className={`${inputClass} [color-scheme:dark]`} />
        <span className="text-sm font-normal text-text-2">{t('radio.form.dateHelp')}</span>
      </Field>

      <Field label={t('radio.form.file')}>
        <input
          type="file"
          accept=".mp3,.m4a,.aac,audio/mpeg,audio/mp4,audio/aac"
          disabled={busy}
          onChange={(e) => void pick(e.target.files?.[0])}
          className="text-[0.9375rem] font-normal text-text-2 file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:font-bold file:text-white"
        />
        <span className="text-sm font-normal text-text-2">{audio ? formatDuration(audio.seconds) : t('radio.form.fileHelp')}</span>
      </Field>
      <ErrorText>{fileError}</ErrorText>

      {percent !== null && (
        <div role="status" className="flex flex-col gap-2 text-[0.9375rem]">
          {t('radio.form.sending', { percent })}
          <span className="h-2 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
          </span>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={`${btnRed} self-start disabled:opacity-50`}>
        {t('radio.form.submit')}
      </button>
    </form>
  );
}

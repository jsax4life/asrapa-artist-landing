import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { panel } from '@/components/dashboard-components/ListenStatsParts';
import { ErrorText, Field, inputClass } from '@/components/radio/shared';
import { createShow, errorText, sendCover, updateShow, type PodcastOptions, type Show, type ShowKind } from '@/lib/podcasts';
import { Cover, CoverPicker } from './Cover';

interface Props {
  kind: ShowKind;
  /** Émission à modifier ; absente pour une création. La pochette d'une émission existante se change sur sa page. */
  show?: Show;
  options: PodcastOptions;
  onCancel: () => void;
  onSaved: (id: string) => unknown;
}

export default function ShowForm({ kind, show, options, onCancel, onSaved }: Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    title: show?.title ?? '',
    description: show?.description ?? '',
    category: show?.category.slug ?? (kind === 'sketch' ? options.sketchCategory : ''),
    language: show?.language.slug ?? '',
  });
  const [cover, setCover] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const set = (field: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [field]: e.target.value });
  const textOf = (e: unknown) => errorText(e, { busy: t('podcasts.busy'), other: t('podcasts.failed') });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!show && !cover) return setError(t('podcasts.cover.required'));
    setBusy(true);
    setError('');
    const fields = { ...form, title: form.title.trim(), description: form.description.trim() };
    try {
      if (show) {
        await updateShow(show.id, fields);
        toast.success(t('podcasts.form.updated'));
        return await onSaved(show.id);
      }
      const id = await createShow({ kind, ...fields });
      // L'émission existe déjà : si la pochette ne passe pas, on la redemande sur sa page, sans créer de doublon.
      try {
        await sendCover(id, cover!);
        toast.success(t('podcasts.form.created'));
      } catch (coverError) {
        toast.error(`${t('podcasts.form.coverFailed')} ${textOf(coverError)}`);
      }
      await onSaved(id);
    } catch (e) {
      setError(textOf(e));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${panel} flex max-w-[760px] flex-col gap-5`}>
      <h3 className="text-lg font-bold text-white">{t(show ? 'podcasts.form.editTitle' : `podcasts.create.${kind}`)}</h3>
      <Field label={t('podcasts.form.name')}>
        <input required maxLength={120} value={form.title} disabled={busy} onChange={set('title')} placeholder={t(`podcasts.form.namePlaceholder.${kind}`)} className={inputClass} />
      </Field>
      <Field label={t('podcasts.form.description')}>
        <textarea rows={3} maxLength={2000} value={form.description} disabled={busy} onChange={set('description')} placeholder={t('podcasts.form.descriptionPlaceholder')} className={inputClass} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        {kind === 'podcast' && (
          <Field label={t('podcasts.form.category')}>
            <select required value={form.category} disabled={busy} onChange={set('category')} className={inputClass}>
              <option value="">{t('podcasts.form.choose')}</option>
              {options.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
        )}
        <Field label={t('podcasts.form.language')}>
          <select required value={form.language} disabled={busy} onChange={set('language')} className={inputClass}>
            <option value="">{t('podcasts.form.choose')}</option>
            {options.languages.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
          </select>
        </Field>
      </div>
      {!show && (
        <div className="flex flex-wrap items-center gap-4">
          <Cover url={preview} className="size-28" />
          <div className="flex flex-1 basis-48 flex-col items-start gap-2">
            <span className="text-[0.9375rem] font-medium text-white">{t('podcasts.cover.label')}</span>
            <span className="text-sm text-[#C4C4C4]">{t('podcasts.cover.help')}</span>
            <CoverPicker
              label={t(cover ? 'podcasts.cover.change' : 'podcasts.cover.add')}
              disabled={busy}
              onPick={(file) => { setError(''); setCover(file); }}
              onProblem={(key) => setError(t(`podcasts.cover.${key}`))}
            />
          </div>
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={`${btnRedSmall} disabled:opacity-50`}>
          {t(busy ? 'podcasts.form.saving' : show ? 'podcasts.form.save' : 'podcasts.form.create')}
        </button>
        <button type="button" disabled={busy} onClick={onCancel} className={`${btnOutlineSmall} disabled:opacity-50`}>{t('podcasts.cancel')}</button>
      </div>
    </form>
  );
}

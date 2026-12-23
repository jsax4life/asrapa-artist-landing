import { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { btnOutlineSmall, btnRedSmall, card } from '@/components/site/styles';
import { EMPTY_PROGRAM, getPrograms, getThemes, ProgramDetails, programDetails, ProgramTheme, RadioProgram, saveProgram } from '@/lib/radio';
import ProgramFields from './ProgramFields';
import { ErrorText, isExpired, useRadioError } from './shared';

/** Les programmes de la radio : leur thème, leurs jours et leur heure, montrés aux auditeurs dans l'application. */
export default function RadioPrograms({ onExpired }: { onExpired: () => void }) {
  const { t } = useTranslation();
  const errorText = useRadioError();
  const [programs, setPrograms] = useState<RadioProgram[] | null>(null);
  const [themes, setThemes] = useState<ProgramTheme[]>([]);
  // null : aucune fiche ouverte ; '' : nouveau programme ; sinon l'identifiant du programme modifié.
  const [open, setOpen] = useState<string | null>(null);
  const [details, setDetails] = useState<ProgramDetails>(EMPTY_PROGRAM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fail = (e: unknown) => (isExpired(e) ? onExpired() : setError(errorText(e)));

  useEffect(() => {
    Promise.all([getPrograms(), getThemes()])
      .then(([list, all]) => {
        setPrograms(list);
        setThemes(all);
      })
      .catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!programs) return error ? <ErrorText>{error}</ErrorText> : <LoadingSpinner />;

  const edit = (program?: RadioProgram) => {
    setError('');
    setDetails(program ? programDetails(program) : EMPTY_PROGRAM);
    setOpen(program?._id ?? '');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const saved = await saveProgram(details, open || undefined);
      setPrograms([...programs.filter((p) => p._id !== saved._id), saved].sort((a, b) => a.name.localeCompare(b.name)));
      setOpen(null);
      toast.success(t('radio.program.done'));
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const summary = (program: RadioProgram) => {
    const { theme, usualDays, usualTime } = programDetails(program);
    const labels = t('radio.form.days', { returnObjects: true }) as string[];
    return [
      theme && t(`radio.themes.${theme}`, { defaultValue: themes.find((x) => x.slug === theme)?.name ?? theme }),
      usualDays.map((d) => labels[d - 1]).join(', '),
      usualTime,
    ]
      .filter(Boolean)
      .join(' · ');
  };

  const form = (
    <form onSubmit={submit} className={`${card} flex max-w-[760px] flex-col gap-5 p-5`}>
      <ProgramFields value={details} onChange={setDetails} themes={themes} disabled={busy} />
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={`${btnRedSmall} disabled:opacity-50`}>
          {t('radio.program.save')}
        </button>
        <button type="button" disabled={busy} onClick={() => setOpen(null)} className={btnOutlineSmall}>
          {t('radio.program.cancel')}
        </button>
      </div>
    </form>
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-text-2">{t('radio.program.intro')}</p>
      {open === '' ? (
        form
      ) : (
        <button type="button" disabled={busy} onClick={() => edit()} className={`${btnRedSmall} self-start`}>
          {t('radio.program.add')}
        </button>
      )}
      {programs.length === 0 && open === null && <p className="text-text-2">{t('radio.program.empty')}</p>}
      <ul className="flex flex-col gap-3">
        {programs.map((program) => (
          <li key={program._id}>
            {open === program._id ? (
              form
            ) : (
              <div className={`${card} flex items-center justify-between gap-4 p-4`}>
                <div className="min-w-0">
                  <p className="font-bold">{program.name}</p>
                  <p className="text-sm text-text-2">{summary(program) || t('radio.program.incomplete')}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => edit(program)} aria-label={t('radio.program.editName', { name: program.name })} className={btnOutlineSmall}>
                  {t('radio.program.edit')}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

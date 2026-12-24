import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { btnRed } from '@/components/site/styles';
import { bookableMonths, monthName, type RegieRequest } from '@/lib/regie';

const input = 'min-h-12 w-full rounded-2xl border border-white/20 bg-black/40 px-4 text-white placeholder:text-[#8A8A8A] focus:border-primary focus:outline-none';
const label = 'flex flex-col gap-1.5 text-sm text-[#C4C4C4]';

interface Props {
  pack: string;
  /** Annonceur sans compte : on lui demande aussi son nom. */
  askName?: boolean;
  defaultPhone?: string;
  onSend: (body: RegieRequest) => Promise<unknown>;
  onSent: () => void;
}

export function RequestForm({ pack, askName = false, defaultPhone = '', onSend, onSent }: Props) {
  const { t, i18n } = useTranslation();
  const months = bookableMonths();
  const [form, setForm] = useState({ clientName: '', phone: defaultPhone, month: months[0], subject: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const set = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    const { clientName, ...rest } = form;
    try {
      await onSend({ pack, ...rest, ...(askName && { clientName }) });
      onSent();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : t('regie.form.failed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {askName && <label className={label}>{t('regie.form.name')}<input className={input} required maxLength={80} autoComplete="organization" value={form.clientName} onChange={(e) => set({ clientName: e.target.value })} /></label>}
      <label className={label}>{t('regie.form.phone')}<input className={input} required type="tel" maxLength={20} autoComplete="tel" placeholder="+235 66 00 00 00" value={form.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
      <label className={label}>{t('regie.form.month')}
        <select className={input} value={form.month} onChange={(e) => set({ month: e.target.value })}>
          {months.map((m) => <option key={m} value={m}>{monthName(m, i18n.language)}</option>)}
        </select>
      </label>
      <label className={`${label} ${askName ? '' : 'sm:col-span-2'}`}>{t(askName ? 'regie.form.product' : 'regie.form.release')}<input className={input} required={!askName} maxLength={200} value={form.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
      <div className="flex flex-col items-start gap-3 sm:col-span-2">
        {error && <p role="alert" className="text-[#FF8A80]">{error}</p>}
        <button type="submit" disabled={sending} className={`${btnRed} disabled:opacity-60`}>{t(sending ? 'regie.form.sending' : 'regie.form.send')}</button>
        <p className="text-sm text-[#C4C4C4]">{t('regie.form.noPayment')}</p>
      </div>
    </form>
  );
}

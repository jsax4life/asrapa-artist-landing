import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { SUPPORT_TYPES, type RegiePack } from '@/lib/regie';

/** Packs proposés par le serveur ; on en choisit un, puis on remplit la demande. */
export function Packs({ packs, selected, onSelect }: { packs: RegiePack[]; selected: string; onSelect: (id: string) => void }) {
  const { t } = useTranslation();
  const number = useNumber();
  const lines = ({ digital, needs }: RegiePack) => [
    ...(digital.weeks ? [t('regie.contents.weeks', { count: digital.weeks })] : []),
    ...(digital.posts ? [t('regie.contents.posts', { count: digital.posts })] : []),
    ...(digital.videos ? [t('regie.contents.videos', { count: digital.videos })] : []),
    ...SUPPORT_TYPES.filter((type) => needs[type] > 0).map((type) => t(`regie.contents.${type}`, { count: needs[type] })),
  ];
  return (
    <div role="radiogroup" aria-label={t('regie.choosePack')} className="grid gap-4 md:grid-cols-3">
      {packs.map((p) => {
        const on = p.id === selected;
        return (
          <label
            key={p.id}
            className={`flex cursor-pointer flex-col gap-3 rounded-[28px] border p-5 text-left transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-white ${on ? 'border-primary bg-primary/10' : 'border-white/10 bg-[rgba(28,24,23,0.9)] hover:border-white/40'}`}
          >
            <input type="radio" name="regie-pack" value={p.id} checked={on} onChange={() => onSelect(p.id)} className="sr-only" />
            <span className="flex items-center justify-between gap-3">
              <b className="font-display text-xl font-extrabold text-white">{t(`regie.packs.${p.id}`)}</b>
              <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-primary bg-primary text-white' : 'border-white/30'}`}>{on && <Check className="size-4" />}</span>
            </span>
            <span className="text-[#C4C4C4]"><b className="text-[1.75rem] leading-none tabular-nums text-white">{number(p.price)}</b> FCFA</span>
            {p.renewal && <span className="text-sm text-[#C4C4C4]">{t('regie.renewal', { price: number(p.renewal) })}</span>}
            <ul className="flex flex-col gap-1.5 text-sm text-[#E0E0E0]">
              {lines(p).map((line) => (
                <li key={line} className="flex gap-2"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{line}</li>
              ))}
            </ul>
          </label>
        );
      })}
    </div>
  );
}

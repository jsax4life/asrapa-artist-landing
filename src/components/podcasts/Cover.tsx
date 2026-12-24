import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { btnOutlineSmall } from '@/components/site/styles';
import mark from '@/assets/images/asrapa-icon-transparent.png';
import { logoProblem } from '@/lib/radio';

/** Pochette d'une émission ; l'icône AsraPa quand elle n'en a pas encore. */
export function Cover({ url, className }: { url: string | null; className: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#2A2422] ${className}`}>
      {url ? <img src={url} alt="" className="size-full object-cover" /> : <img src={mark} alt="" className="w-1/2" />}
    </span>
  );
}

interface CoverPickerProps {
  label: ReactNode;
  /** Nom lu par les lecteurs d'écran ; la pochette d'une émission par défaut. */
  name?: string;
  disabled?: boolean;
  onPick: (file: File) => void;
  /** Clé podcasts.cover.* : mauvais format ou image trop lourde. */
  onProblem: (key: 'type' | 'size') => void;
}

export function CoverPicker({ label, name, disabled, onPick, onProblem }: CoverPickerProps) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label={name ?? t('podcasts.cover.label')}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ''; // choisir deux fois le même fichier doit marcher
          if (!file) return;
          const problem = logoProblem(file);
          if (problem) onProblem(problem);
          else onPick(file);
        }}
      />
      <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={`${btnOutlineSmall} disabled:opacity-50`}>
        {label}
      </button>
    </>
  );
}

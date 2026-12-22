import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RadioError } from '@/lib/radio';

export const inputClass =
  'min-h-12 w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-white placeholder:text-text-3 outline-none focus:border-white disabled:opacity-60';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-[0.9375rem] font-medium text-white">
      {label}
      {children}
    </label>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-[0.9375rem] text-[#FF8A80]">
      {children}
    </p>
  );
}

/** Texte à montrer pour une erreur : celui du serveur s'il existe, sinon le nôtre. */
export function useRadioError() {
  const { t } = useTranslation();
  return (error: unknown) => {
    if (!(error instanceof RadioError)) return t('radio.errors.server');
    return error.message || t(`radio.errors.${error.code}`);
  };
}

export const isExpired = (error: unknown) => error instanceof RadioError && error.code === 'expired';

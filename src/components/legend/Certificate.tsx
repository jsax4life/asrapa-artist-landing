import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { useNumber } from '@/components/dashboard-components/ListenStatsParts';
import type { LegendCertificate } from '@/lib/legend';
import logo from '@/assets/images/asrapa-logo-white.png';
import { Disc } from './Disc';

/** À l'impression, seul le certificat sort, sur une page A4 couchée. « Enregistrer en PDF » se choisit dans la fenêtre du navigateur. */
const PRINT = `@media print {
  @page { size: A4 landscape; margin: 0; }
  html, body { background: #000 !important; }
  body > *:not(#legend-certificate) { display: none !important; }
  #legend-certificate { position: static !important; padding: 0 !important; overflow: hidden !important; }
  #legend-certificate .no-print { display: none !important; }
  #legend-certificate .sheet { width: 297mm; height: 209mm; max-width: none; border: 0; border-radius: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;

export default function Certificate({ certificate, onClose }: { certificate: LegendCertificate; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const number = useNumber();
  const level = t(`legend.levels.${certificate.level}`);
  const date = new Date(certificate.grantedAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Ndjamena' });

  useEffect(() => {
    const title = document.title;
    document.title = `${certificate.number} - ${certificate.songTitle}`; // nom proposé pour le fichier PDF
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', close);
    return () => {
      document.title = title;
      window.removeEventListener('keydown', close);
    };
  }, [certificate, onClose]);

  return createPortal(
    <div
      id="legend-certificate"
      role="dialog"
      aria-modal="true"
      aria-label={t('legend.certificate.title')}
      className="fixed inset-0 z-50 flex flex-col items-center gap-4 overflow-auto bg-black/90 p-4 sm:justify-center"
    >
      <style>{PRINT}</style>
      <div className="sheet flex w-full max-w-[960px] flex-col items-center justify-center gap-4 rounded-[28px] border border-white/15 bg-black bg-[radial-gradient(80%_110%_at_50%_0%,rgba(255,0,0,.38),transparent_62%)] px-6 py-10 text-center text-white sm:px-16">
        <img src={logo} alt="AsraPa" className="h-9 w-auto sm:h-11" />
        <Disc level={certificate.level} className="size-24 sm:size-28" />
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#FF8A80]">AsraPa Legend {level}</p>
        <p className="text-[#E0E0E0]">{t('legend.certificate.awardedTo')}</p>
        <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">{certificate.songTitle}</h2>
        <p className="text-xl font-bold sm:text-2xl">{certificate.artistName}</p>
        <p className="text-[#E0E0E0]">{t('legend.certificate.verified', { count: certificate.verifiedListeners, value: number(certificate.verifiedListeners) })}</p>
        <p className="font-bold tabular-nums">{certificate.number} · {date}</p>
        <p className="max-w-xl text-xs leading-relaxed text-[#C4C4C4]">{t('legend.certificate.legal')}</p>
      </div>
      <div className="no-print flex flex-wrap justify-center gap-3">
        <button type="button" autoFocus onClick={() => window.print()} className={btnRedSmall}>{t('legend.certificate.print')}</button>
        <button type="button" onClick={onClose} className={btnOutlineSmall}>{t('legend.certificate.close')}</button>
      </div>
    </div>,
    document.body
  );
}

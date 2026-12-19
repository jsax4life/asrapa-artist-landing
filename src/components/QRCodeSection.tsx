import React from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import asraPaIconMark from '@/assets/images/asrapa-icon-mark.png';

/** Mène à la précommande sur asrapa.com tant que l'application n'est pas publiée sur les stores. */
const PREORDER_URL = 'https://www.asrapa.com/#precommande';

const QRCodeSection: React.FC = () => {
  const { t } = useTranslation();
  const brand = t('brand');

  return (
    <section className="flex flex-col items-center gap-10 border-t border-line bg-black px-5 py-[clamp(72px,12vh,140px)] text-center">
      <h2 className="max-w-[18ch] font-display text-[clamp(1.75rem,5vw,3.25rem)] font-black leading-[1.08] tracking-[-0.02em] text-white">
        {t('about.scanDownload', { brand })}
      </h2>

      <div className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(255,0,0,0.2)]">
        <QRCodeSVG
          value={PREORDER_URL}
          size={220}
          bgColor="#ffffff"
          fgColor="#0a0a0a"
          level="H"
          imageSettings={{
            src: asraPaIconMark,
            height: 44,
            width: 44,
            excavate: true,
          }}
        />
      </div>
    </section>
  );
};

export default QRCodeSection;

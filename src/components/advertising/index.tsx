import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import heroImage from '@/assets/images/asrapa-ads-hero.png';
import { WHATSAPP_ADS_URL } from '@/config/app';
import { PublicPacks } from '@/components/regie/PublicPacks';
import { btnRed, card, container, section } from '@/components/site/styles';

/*
 * Page Publicité : nouveau design, contenu inchangé (mêmes clés advertisingPage,
 * même ordre des sections, même lien WhatsApp et même numéro).
 */

const EXTERNAL = { target: '_blank', rel: 'noreferrer' } as const;

const soundBarHeights = [18, 34, 50, 28, 58, 40, 22, 46, 32, 52, 26];
const waveHeights = ['40%', '75%', '100%', '60%', '30%'];

const Eyebrow: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light = false }) => (
  <p
    className={`inline-flex items-center gap-2.5 text-[0.8125rem] font-bold uppercase tracking-[0.16em] ${
      light ? 'text-white' : 'text-primary'
    }`}
  >
    <span className={`h-0.5 w-6 ${light ? 'bg-white' : 'bg-primary'}`} aria-hidden="true"></span> {children}
  </p>
);

const sectionH2 = 'mt-3 max-w-[22ch] font-display text-[clamp(2rem,6vw,3.25rem)] font-extrabold leading-[1.05]';

const AdvertisingPage: React.FC = () => {
  const { t } = useTranslation();
  const k = (key: string) => t(`advertisingPage.${key}`);

  const strongRest = (strong: string, rest: string) => (
    <>
      <strong>{k(strong)}</strong> {k(rest)}
    </>
  );

  const formats = ['audio', 'visual', 'canvas', 'voice', 'playlist'];
  const solutionItems = (id: string) =>
    [1, 2, 3].map((i) => (
      <li key={i} className="relative pl-[18px] text-[#EDEDED]">
        <span
          className={`absolute left-0 top-[0.6em] size-2 rounded-full ${id === 'sponsoring' ? 'bg-white' : 'bg-primary'}`}
          aria-hidden="true"
        />
        {strongRest(`solutions.${id}.item${i}Strong`, `solutions.${id}.item${i}Rest`)}
      </li>
    ));

  return (
    <div className="bg-black text-white">
      <section className={`${container} grid items-center gap-10 py-12 pb-16 min-[960px]:grid-cols-[1.1fr_0.9fr] min-[960px]:gap-14 min-[960px]:py-20 min-[960px]:pb-24`} id="top">
        <div>
          <Eyebrow>{k('eyebrow')}</Eyebrow>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,9vw,4.5rem)] font-black leading-[1.02]">
            {k('titleBefore')} <em className="not-italic text-primary">{k('titleAccent')}</em>
          </h1>
          <p className="mt-5 text-[1.1875rem] [&_strong]:text-primary">{strongRest('leadStrong', 'leadRest')}</p>
          <p className="mt-3 max-w-[58ch] text-text-2">{k('note')}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a className={btnRed} href={WHATSAPP_ADS_URL} {...EXTERNAL}>
              {k('talkAboutCampaign')}
              <ArrowRight className="size-5" aria-hidden="true" />
            </a>
            <span className="font-medium text-text-2">WhatsApp&nbsp; +235 87 50 91 91</span>
          </div>
          <div className="mt-7 flex flex-wrap gap-2" aria-label={k('channelsAria')}>
            {['app', 'miniApp', 'kaiOS', 'ussd', 'bunda'].map((channel) => (
              <span key={channel} className="rounded-full border border-[#3A3A3A] px-3.5 py-1.5 text-sm text-text-2">
                {k(`channels.${channel}`)}
              </span>
            ))}
          </div>
        </div>

        <div className="relative aspect-[4/5] max-h-[640px] overflow-hidden rounded-3xl border border-line">
          <img src={heroImage} alt={k('heroImageAlt')} className="size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.85),transparent_55%)]" aria-hidden="true" />
          <div className="absolute left-3.5 top-3.5 z-[1] flex items-center gap-2.5 rounded-[14px] border border-line bg-[rgba(11,11,11,.9)] px-3.5 py-2.5 backdrop-blur-md">
            <span className="size-[9px] rounded-full bg-primary shadow-[0_0_0_4px_rgba(255,0,0,.2)]" />
            <div>
              <small className="block text-[0.6875rem] uppercase tracking-[0.1em] text-text-3">{k('mediaGround')}</small>
              <strong className="block text-[0.9375rem]">{k('mediaGroundValue')}</strong>
            </div>
          </div>
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-[1] flex items-center gap-3.5 rounded-[14px] border border-line bg-[rgba(11,11,11,.9)] px-4 py-3 backdrop-blur-md">
            <div className="flex h-10 flex-none items-center gap-[3px]" aria-hidden="true">
              {soundBarHeights.map((height, i) => (
                <i key={i} className="w-1 rounded bg-primary" style={{ height: `${height}px` }} />
              ))}
            </div>
            <p className="font-bold">{k('soundCardText')}</p>
          </div>
        </div>
      </section>

      <section className="bg-primary text-white" aria-label={k('keyFigureAria')}>
        <div className={`${container} grid items-center gap-x-8 gap-y-2 py-10 md:grid-cols-[auto_auto_1fr]`}>
          <span className="text-[0.8125rem] font-bold uppercase tracking-[0.16em]">{k('signal.label')}</span>
          <strong className="font-display text-[clamp(3rem,10vw,4.5rem)] font-black leading-none [font-stretch:112%]">
            {k('signal.value')}
          </strong>
          <p className="max-w-[46ch] text-lg">{k('signal.description')}</p>
        </div>
      </section>

      <section className={section} id="pourquoi">
        <div className={container}>
          <Eyebrow>{k('why.eyebrow')}</Eyebrow>
          <h2 className={sectionH2}>{k('why.title')}</h2>
          <div className="mt-10 grid gap-3 min-[900px]:grid-cols-3 min-[900px]:gap-4">
            {['A', 'B', 'C'].map((marker) => (
              <article key={marker} className={`${card} p-6`}>
                <span className="grid size-11 place-items-center rounded-xl bg-primary/[0.12] font-display text-xl font-black text-primary">
                  {marker}
                </span>
                <h3 className="mt-[18px] font-display text-[1.3125rem] font-extrabold">{k(`why.card${marker}.title`)}</h3>
                <p className="mt-2 text-text-2">{k(`why.card${marker}.body`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${section} border-y border-line bg-surface`} id="formats">
        <div className={container}>
          <div className="grid items-end gap-4 min-[900px]:grid-cols-[1.2fr_0.8fr] min-[900px]:gap-12">
            <div>
              <Eyebrow>{k('formats.eyebrow')}</Eyebrow>
              <h2 className={sectionH2}>{k('formats.title')}</h2>
            </div>
            <p className="text-[1.0625rem] text-text-2">{k('formats.subtitle')}</p>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 min-[1100px]:grid-cols-5">
            {formats.map((format, index) => (
              <article key={format} className="flex flex-col rounded-2xl border border-line bg-black p-[22px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-black text-primary">{`0${index + 1}`}</span>
                  <small className="whitespace-nowrap rounded-full border border-line px-2.5 py-0.5 text-xs text-text-2">
                    {k(`formats.${format}.tag`)}
                  </small>
                </div>
                <div className="mb-1 mt-5 flex h-7 items-end gap-1" aria-hidden="true">
                  {waveHeights.map((height, i) => (
                    <i
                      key={i}
                      className="w-1.5 rounded-[3px] bg-[linear-gradient(to_top,rgba(255,0,0,.35),#FF0000)]"
                      style={{ height }}
                    />
                  ))}
                </div>
                <h3 className="mt-3 font-display text-[1.1875rem] font-extrabold">{k(`formats.${format}.title`)}</h3>
                <p className="mt-2 text-[0.9375rem] text-text-2">{k(`formats.${format}.body`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={section} id="solutions">
        <div className={container}>
          <div className="grid items-end gap-4 min-[900px]:grid-cols-[1.2fr_0.8fr] min-[900px]:gap-12">
            <div>
              <Eyebrow>{k('solutions.eyebrow')}</Eyebrow>
              <h2 className={sectionH2}>{k('solutions.title')}</h2>
            </div>
            <p className="text-[1.0625rem] text-text-2">{k('solutions.subtitle')}</p>
          </div>
          <div className="mt-10 grid gap-3 min-[900px]:grid-cols-2 min-[900px]:gap-4">
            <article className="rounded-[20px] border border-[#7A0000] bg-[linear-gradient(160deg,#B30000,#4A0000)] p-7">
              <p className="text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-white/80">{k('solutions.sponsoring.kicker')}</p>
              <h3 className="mt-2.5 font-display text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight">
                {k('solutions.sponsoring.title')}
              </h3>
              <ul className="mt-5 grid gap-3">{solutionItems('sponsoring')}</ul>
            </article>
            <article
              className="flex min-h-[360px] flex-col justify-end rounded-[20px] border border-line bg-cover bg-center p-7"
              style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.93)), url(${heroImage})` }}
            >
              <p className="text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-white/80">{k('solutions.endorsement.kicker')}</p>
              <h3 className="mt-2.5 font-display text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight">
                {k('solutions.endorsement.title')}
              </h3>
              <ul className="mt-5 grid gap-3">{solutionItems('endorsement')}</ul>
            </article>
          </div>

          <article className={`${card} mt-4 grid gap-8 rounded-[20px] p-7 min-[960px]:grid-cols-[0.9fr_1.1fr] min-[960px]:items-center min-[960px]:p-10`}>
            <div>
              <Eyebrow>{k('crossmedia.eyebrow')}</Eyebrow>
              <h3 className="mt-3 font-display text-[clamp(1.5rem,4vw,2.25rem)] font-extrabold leading-tight">{k('crossmedia.title')}</h3>
              <p className="mt-3 text-text-2">{k('crossmedia.body')}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 min-[640px]:grid-cols-4" aria-label={k('crossmedia.mapAria')}>
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="rounded-[14px] bg-surface-2 p-4">
                  <span className="font-display text-sm font-black text-primary">{`0${step}`}</span>
                  <strong className="mt-2.5 block text-[1.0625rem]">{k(`crossmedia.step${step}Title`)}</strong>
                  <small className="mt-0.5 block text-text-3">{k(`crossmedia.step${step}Label`)}</small>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <PublicPacks />

      <section className={container}>
        <div className="grid gap-8 rounded-[28px] border border-[#4A0A0A] bg-[radial-gradient(120%_140%_at_50%_0%,#B30000_0%,#3A0000_45%,#0B0B0B_80%)] px-6 py-12 min-[960px]:grid-cols-[0.9fr_1.1fr] min-[960px]:items-center min-[960px]:px-14 min-[960px]:py-16">
          <div>
            <Eyebrow light>{k('start.eyebrow')}</Eyebrow>
            <h2 className="mt-3 font-display text-[clamp(2rem,6vw,3.25rem)] font-black leading-[1.05]">{k('start.title')}</h2>
          </div>
          <div className="grid gap-5">
            <ol className="grid gap-3">
              {[1, 2, 3].map((step) => (
                <li key={step} className="flex items-start gap-3.5 rounded-[14px] border border-white/[0.12] bg-black/35 p-4">
                  <span className="grid size-[34px] flex-none place-items-center rounded-full bg-white font-display font-black text-black">
                    {step}
                  </span>
                  <p className="text-[#EDEDED]">{strongRest(`start.step${step}Strong`, `start.step${step}Rest`)}</p>
                </li>
              ))}
            </ol>
            <a
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 justify-self-start rounded-full bg-white px-[26px] text-[1.1875rem] font-bold text-black hover:bg-[#E6E6E6]"
              href={WHATSAPP_ADS_URL}
              {...EXTERNAL}
            >
              {k('start.cta')}
              <ArrowRight className="size-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdvertisingPage;

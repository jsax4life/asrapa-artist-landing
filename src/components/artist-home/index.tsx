import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Globe2,
  Info,
  LineChart,
  Music2,
  Plus,
  TextQuote,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { WHATSAPP_PRICES_URL, WHATSAPP_URL } from '@/config/app';
import {
  btnOutline,
  btnOutlineLight,
  btnRed,
  btnWhite,
  card,
  container,
  eyebrow,
  lead,
  section,
  sectionTitle,
} from '@/components/site/styles';
import { CommunitySection } from './CommunitySection';
import { LiveStatsCard } from './LiveStatsCard';
import artistHomeImage from '../../assets/images/artist-home.png';

const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;

type TextItem = { title: string; body: string };
type Plan = { name: string; desc: string; amount: string; online: string; cta: string };
type FaqItem = { q: string; a: string };

const iconBox = 'grid size-11 place-items-center rounded-xl bg-primary/[0.12] text-primary';

const Hero = () => {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden pb-16 pt-10 min-[960px]:pb-24 min-[960px]:pt-[72px]">
      <div
        className="pointer-events-none absolute -bottom-[40%] -right-[20%] left-[30%] h-[80%] bg-[radial-gradient(closest-side,rgba(255,0,0,.22),transparent)]"
        aria-hidden="true"
      />
      <div className={`${container} relative grid items-center gap-10 min-[960px]:grid-cols-[1.1fr_0.9fr] min-[960px]:gap-14`}>
        <div>
          <p className={eyebrow}>{t('site.home.hero.eyebrow')}</p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,10vw,4.75rem)] font-black leading-[1.02] tracking-[-0.01em]">
            {t('site.home.hero.titleStart')} <em className="not-italic text-primary">{t('site.home.hero.titleAccent')}</em>
          </h1>
          <p className={`${lead} text-lg`}>{t('site.home.hero.lead')}</p>
          <div className="mt-7 flex flex-col gap-3 min-[600px]:flex-row min-[600px]:flex-wrap">
            <Link to={ROUTES.REGISTRATION} className={btnRed}>
              {t('site.nav.signupArtist')} <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <a href="#tarifs" className={btnOutline}>
              {t('site.home.hero.seePricing')}
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem] text-text-2">
            {[t('site.home.hero.proofRevenue'), t('site.home.hero.proofPrice')].map((proof) => (
              <li key={proof} className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                {proof}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="aspect-[4/4.2] overflow-hidden rounded-3xl border border-line bg-[#300]">
            <img
              src={artistHomeImage}
              alt={t('site.home.hero.imageAlt')}
              className="size-full object-cover object-[50%_20%]"
            />
          </div>
          <LiveStatsCard className="relative mx-3 -mt-12 min-[960px]:absolute min-[960px]:bottom-8 min-[960px]:-left-10 min-[960px]:m-0 min-[960px]:w-[340px]" />
        </div>
      </div>
    </section>
  );
};

const KeyFigures = () => {
  const { t } = useTranslation();
  const figures = [
    { value: t('site.home.figures.revenueValue'), unit: t('site.home.figures.revenueUnit'), text: t('site.home.figures.revenue') },
    { value: t('site.home.figures.priceValue'), unit: t('site.home.figures.priceUnit'), text: t('site.home.figures.price') },
    { value: t('site.home.figures.localValue'), unit: t('site.home.figures.localUnit'), text: t('site.home.figures.local') },
  ];
  return (
    <section className="border-y border-line bg-surface" aria-label={t('site.home.figures.aria')}>
      <ul className={`${container} grid md:grid-cols-3`}>
        {figures.map((figure) => (
          <li
            key={figure.value}
            className="border-b border-line py-7 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:py-10 md:first:pl-0 md:last:border-r-0"
          >
            <b className="block whitespace-nowrap font-display text-[clamp(2.25rem,8vw,3rem)] font-black leading-none md:text-[clamp(1.5rem,3.4vw,3rem)] [font-stretch:112%]">
              {figure.value}
              <span className="text-[0.5em] font-extrabold text-text-2">&nbsp;{figure.unit}</span>
            </b>
            <p className="mt-2 max-w-[32ch] text-text-2">{figure.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

const Benefits = () => {
  const { t } = useTranslation();
  const items = [
    { icon: LineChart, title: t('site.home.benefits.statsTitle'), body: t('site.home.benefits.statsBody') },
    { icon: Globe2, title: t('site.home.benefits.diasporaTitle'), body: t('site.home.benefits.diasporaBody') },
    { icon: Zap, title: t('site.home.benefits.fastTitle'), body: t('site.home.benefits.fastBody') },
    { icon: TextQuote, title: t('site.home.benefits.lyricsTitle'), body: t('site.home.benefits.lyricsBody') },
  ];
  return (
    <section className={section} id="avantages">
      <div className={container}>
        <p className={eyebrow}>{t('site.home.benefits.eyebrow')}</p>
        <h2 className={sectionTitle}>{t('site.home.benefits.title')}</h2>
        <p className={lead}>{t('site.home.benefits.lead')}</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          <article className="flex flex-col rounded-2xl border border-[#4A0A0A] bg-[linear-gradient(160deg,#2A0000_0%,hsl(var(--surface))_60%)] p-6 lg:row-span-2">
            <div className={iconBox}>
              <Music2 className="size-[22px]" aria-hidden="true" />
            </div>
            <h3 className="mt-[18px] font-display text-[1.3125rem] font-extrabold">{t('site.home.benefits.revenueTitle')}</h3>
            <p className="mt-2 text-text-2">{t('site.home.benefits.revenueBody')}</p>
            <div className="pt-6 lg:mt-auto">
              <span className="whitespace-nowrap font-display text-6xl font-black leading-none text-primary [font-stretch:112%]">
                {t('site.home.benefits.revenueFigure')}
              </span>
              <p className="text-text-2">{t('site.home.benefits.revenueFigureLabel')}</p>
            </div>
          </article>
          {items.map(({ icon: Icon, title, body }) => (
            <article key={title} className={`${card} p-6`}>
              <div className={iconBox}>
                <Icon className="size-[22px]" aria-hidden="true" />
              </div>
              <h3 className="mt-[18px] font-display text-[1.3125rem] font-extrabold">{title}</h3>
              <p className="mt-2 text-text-2">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const Steps = () => {
  const { t } = useTranslation();
  const steps = t('site.home.steps.items', { returnObjects: true }) as TextItem[];
  return (
    <section className={`${section} scroll-mt-20 pt-0 lg:pt-0`} id="fonctionnement">
      <div className={container}>
        <p className={eyebrow}>{t('site.home.steps.eyebrow')}</p>
        <h2 className={sectionTitle}>{t('site.home.steps.title')}</h2>
        <ol className="mt-10 grid gap-3 min-[900px]:grid-cols-3 min-[900px]:gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className={`${card} relative py-6 pl-20 pr-6 min-[900px]:px-7 min-[900px]:pb-7 min-[900px]:pt-[88px]`}
            >
              <span
                className="absolute left-6 top-[22px] grid size-10 place-items-center rounded-full bg-primary font-display text-lg font-black text-white min-[900px]:left-7 min-[900px]:top-7"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <h3 className="font-display text-xl font-extrabold">{step.title}</h3>
              <p className="mt-1.5 text-text-2">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

const DashboardFeatures = () => {
  const { t } = useTranslation();
  const points = t('site.home.dashboard.points', { returnObjects: true }) as TextItem[];
  const modules = t('site.home.dashboard.modules', { returnObjects: true }) as TextItem[];
  const icons = [LineChart, Music2, Upload, Users, TrendingUp, CalendarDays];
  return (
    <section className={`${section} border-y border-line bg-surface`} aria-labelledby="titre-tdb">
      <div className={`${container} grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16`}>
        <div>
          <p className={eyebrow}>{t('site.home.dashboard.eyebrow')}</p>
          <h2 id="titre-tdb" className={sectionTitle}>
            {t('site.home.dashboard.title')}
          </h2>
          <ul className="mt-7 grid gap-3.5">
            {points.map((point) => (
              <li key={point.title} className="flex gap-3 text-text-2">
                <CheckCircle2 className="mt-px size-[22px] flex-none text-primary" aria-hidden="true" />
                <span>
                  <strong className="text-white">{point.title}</strong> : {point.body}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div
          className="rounded-[20px] border border-line bg-surface p-4 shadow-[0_30px_80px_-30px_rgba(255,0,0,0.25)] md:p-5"
          aria-label={t('site.home.dashboard.panelAria')}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
            <b className="font-display text-lg">{t('site.home.dashboard.panelTitle')}</b>
            <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-text-3">
              {t('site.home.dashboard.panelBadge')}
            </span>
          </div>
          <ul className="mt-3.5 grid grid-cols-2 gap-2 md:grid-cols-3">
            {modules.map((module, index) => {
              const Icon = icons[index] ?? Music2;
              return (
                <li key={module.title} className="min-w-0 rounded-xl bg-surface-2 p-3.5">
                  <div className="grid size-9 place-items-center rounded-[10px] bg-primary/[0.12] text-primary">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </div>
                  <b className="mt-2.5 block text-[0.9375rem]">{module.title}</b>
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-text-3">{module.body}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

const Pricing = () => {
  const { t } = useTranslation();
  const plans = t('site.home.pricing.plans', { returnObjects: true }) as Plan[];
  const others = [
    { id: 'podcast', href: `${ROUTES.REGISTRATION}?type=podcast`, external: false },
    { id: 'sketches', href: `${ROUTES.REGISTRATION}?type=sketch`, external: false },
    { id: 'radio', href: WHATSAPP_PRICES_URL, external: true },
  ] as const;
  return (
    <section className={`${section} scroll-mt-20`} id="tarifs">
      <div className={container}>
        <p className={eyebrow}>{t('site.home.pricing.eyebrow')}</p>
        <h2 className={sectionTitle}>{t('site.home.pricing.title')}</h2>
        <p className={lead}>{t('site.home.pricing.lead')}</p>
        <p className={`${card} mt-6 inline-flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-[0.9375rem] text-text-2`}>
          <Info className="mt-0.5 size-5 flex-none text-primary" aria-hidden="true" />
          <span>{t('site.home.pricing.sameForLabels')}</span>
        </p>

        <div className="mt-8 grid gap-3 min-[900px]:grid-cols-3 min-[900px]:gap-4">
          {plans.map((plan, index) => {
            const featured = index === 1;
            return (
              <article
                key={plan.name}
                className={`flex flex-col rounded-[20px] p-6 py-7 ${
                  featured
                    ? 'border-2 border-primary bg-[linear-gradient(180deg,#1A0000,hsl(var(--surface))_55%)]'
                    : 'border border-line bg-surface'
                }`}
              >
                <h3 className="font-display text-[1.375rem] font-extrabold">{plan.name}</h3>
                <p className="mt-1.5 text-[0.9375rem] text-text-2">{plan.desc}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <b className="whitespace-nowrap font-display text-[2.5rem] font-black leading-none [font-stretch:112%]">
                    {plan.amount}
                  </b>
                  <span className="font-medium text-text-2">{t('site.home.pricing.perYear')}</span>
                </p>
                <ul className="mb-6 mt-5 grid gap-2.5 text-[0.9375rem] text-text-2">
                  {[plan.online, t('site.home.pricing.featureStats'), t('site.home.pricing.featureRevenue')].map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <Check className="mt-[3px] size-[18px] flex-none text-primary" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to={ROUTES.REGISTRATION} className={`${featured ? btnRed : btnOutline} mt-auto w-full`}>
                  {plan.cta}
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-10">
          <h3 className="font-display text-xl font-extrabold">{t('site.home.pricing.otherTitle')}</h3>
          <div className="mt-4 grid gap-2 min-[900px]:grid-cols-3">
            {others.map((other) => {
              const label = t(`pricesPage.otherContent.${other.id}.ctaLabel`);
              const linkClass = 'whitespace-nowrap text-[0.9375rem] font-bold text-primary no-underline hover:underline';
              return (
                <div
                  key={other.id}
                  className={`${card} flex flex-wrap items-center justify-between gap-4 rounded-[14px] px-[18px] py-4 min-[900px]:flex-col min-[900px]:items-start`}
                >
                  <div>
                    <div className="font-bold">{t(`pricesPage.otherContent.${other.id}.name`)}</div>
                    <div className="text-sm text-text-3">{t(`pricesPage.otherContent.${other.id}.detail`)}</div>
                  </div>
                  <div className="whitespace-nowrap font-display text-lg font-extrabold">
                    {t(`pricesPage.otherContent.${other.id}.price`)}
                  </div>
                  {other.external ? (
                    <a href={other.href} {...EXTERNAL} className={linkClass}>
                      {label}
                    </a>
                  ) : (
                    <Link to={other.href} className={linkClass}>
                      {label}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

const Faq = () => {
  const { t } = useTranslation();
  const items = t('site.home.faq.items', { returnObjects: true }) as FaqItem[];
  return (
    <section className={`${section} scroll-mt-20`} id="faq">
      <div className={`${container} grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
        <div>
          <p className={eyebrow}>{t('site.home.faq.eyebrow')}</p>
          <h2 className={sectionTitle}>{t('site.home.faq.title')}</h2>
          <p className={lead}>{t('site.home.faq.lead')}</p>
        </div>
        <div className="mt-2 border-t border-line">
          {items.map((item, index) => (
            <details key={item.q} className="group border-b border-line" open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1.0625rem] font-bold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="grid size-8 flex-none place-items-center rounded-full border border-line transition-transform group-open:rotate-45 group-open:border-primary group-open:bg-primary">
                  <Plus className="size-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="pb-5 pr-12 text-text-2">
                {item.a}
                {index === 1 ? (
                  <>
                    {' '}
                    <Link to={ROUTES.TERMS} className="text-white underline">
                      {t('site.home.faq.termsLink')}
                    </Link>
                  </>
                ) : null}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

const FinalCta = () => {
  const { t } = useTranslation();
  return (
    <section className={container} aria-labelledby="titre-appel">
      <div className="relative overflow-hidden rounded-[28px] border border-[#4A0A0A] bg-[radial-gradient(120%_140%_at_50%_0%,#B30000_0%,#3A0000_45%,#0B0B0B_80%)] px-6 py-12 text-center md:px-12 md:py-20">
        <h2
          id="titre-appel"
          className="mx-auto max-w-[16ch] font-display text-[clamp(2.125rem,7vw,3.75rem)] font-black leading-[1.05]"
        >
          {t('site.home.finalCta.title')}
        </h2>
        <p className="mx-auto mt-4 max-w-[48ch] text-[1.0625rem] text-[#E6E6E6]">{t('site.home.finalCta.body')}</p>
        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 min-[600px]:flex-row">
          <Link to={ROUTES.REGISTRATION} className={btnWhite}>
            {t('site.nav.signupArtist')} <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
          <a href="#tarifs" className={btnOutlineLight}>
            {t('site.home.hero.seePricing')}
          </a>
        </div>
        <p className="mt-5 text-[0.9375rem] text-[#E6E6E6]">
          {t('site.home.finalCta.question')}{' '}
          <a href={WHATSAPP_URL} {...EXTERNAL} className="font-bold text-white underline">
            {t('site.home.finalCta.whatsapp')}
          </a>
        </p>
      </div>
    </section>
  );
};

const Index = () => (
  <div className="w-full">
    <Hero />
    <KeyFigures />
    <Benefits />
    <Steps />
    <DashboardFeatures />
    <Pricing />
    <CommunitySection />
    <Faq />
    <FinalCta />
  </div>
);

export default Index;

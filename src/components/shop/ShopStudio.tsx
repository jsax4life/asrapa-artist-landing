import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { Empty, Kpi, KpiGrid, Panel, panel, useNumber } from '@/components/dashboard-components/ListenStatsParts';
import { Cover } from '@/components/podcasts/Cover';
import { useAmount } from '@/components/prepaid/shared';
import { useMyShop } from '@/hooks/use-my-shop';
import type { ArtistProduct, Earning, MyShop, ProductStatus } from '@/lib/shop';
import PayoutAccountForm from './PayoutAccountForm';
import ProductDetails from './ProductDetails';
import ProductForm from './ProductForm';

interface View { name: 'home' | 'form' | 'product'; id?: string }

export function StatusPill({ status }: { status: ProductStatus }) {
  const { t } = useTranslation();
  const tone = status === 'live' ? 'bg-[#2E7D32]' : status === 'rejected' ? 'bg-primary-strong' : status === 'draft' ? 'bg-white/15' : 'bg-[#8A5300]';
  return <span className={`self-start whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold text-white ${tone}`}>{t(`shop.status.${status}`)}</span>;
}

/** La boutique de l'artiste : ses chiffres, ses produits, ses ventes et où il est payé. */
export default function ShopStudio() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const { data, isError, refetch } = useMyShop();
  const [view, setView] = useState<View>({ name: 'home' });
  const refresh = () => client.invalidateQueries({ queryKey: ['my-shop'] });

  if (!data) {
    const state = data === null ? 'soon' : isError ? 'error' : 'loading';
    return (
      <section className={`${panel} flex flex-col items-start gap-3`} role="status">
        <p className="text-white">{t(`shop.${state}`)}</p>
        {state === 'error' && <button type="button" onClick={() => void refetch()} className={btnOutlineSmall}>{t('podcasts.error.retry')}</button>}
      </section>
    );
  }
  const product = data.products.find((p) => p._id === view.id);
  if (view.name === 'form') {
    return (
      <ProductForm
        product={product}
        commissionRate={data.summary.commissionRate}
        onCancel={() => setView(product ? { name: 'product', id: product._id } : { name: 'home' })}
        onSaved={async (id) => {
          await refresh();
          setView({ name: 'product', id });
        }}
      />
    );
  }
  if (view.name === 'product' && product) {
    return (
      <ProductDetails
        key={product._id}
        product={product}
        commissionRate={data.summary.commissionRate}
        refresh={refresh}
        onBack={() => setView({ name: 'home' })}
        onEdit={() => setView({ name: 'form', id: product._id })}
      />
    );
  }
  return <Home shop={data} refresh={refresh} onNew={() => setView({ name: 'form' })} onOpen={(id) => setView({ name: 'product', id })} />;
}

function Home({ shop, refresh, onNew, onOpen }: { shop: MyShop; refresh: () => Promise<unknown>; onNew: () => void; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const number = useNumber();
  const { summary, products, earnings } = shop;
  const percent = Math.round((1 - summary.commissionRate) * 100);
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <section className={`${panel} flex flex-wrap items-center justify-between gap-5 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(255,0,0,.28),transparent_60%)] sm:p-7`}>
        <div className="flex max-w-xl flex-col gap-2">
          <h3 className="font-display text-3xl font-extrabold leading-tight text-white">{t('shop.headline')}</h3>
          <p className="leading-relaxed text-[#E0E0E0]">{t('shop.intro', { percent })}</p>
        </div>
        <button type="button" onClick={onNew} className={btnRedSmall}>{t('shop.new')}</button>
      </section>

      <KpiGrid label={t('shop.title')}>
        <Kpi highlight label={t('shop.kpi.reserved')} value={number(summary.reservedFcfa)} unit="FCFA" hint={t('shop.kpi.reservedHint')} />
        <Kpi label={t('shop.kpi.available')} value={number(summary.availableFcfa)} unit="FCFA" hint={t('shop.kpi.availableHint')} />
        <Kpi label={t('shop.kpi.paid')} value={number(summary.paidFcfa)} unit="FCFA" hint={t('shop.kpi.paidHint')} />
        <Kpi label={t('shop.kpi.units')} value={number(summary.unitsSold)} hint={t('shop.kpi.live', { count: summary.productsLive })} />
      </KpiGrid>

      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title={t('shop.products')}>
          {products.length === 0 ? (
            <ol className="flex flex-col gap-3.5">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex items-center gap-3 text-[#E0E0E0]">
                  <b className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-strong text-white">{n}</b>
                  {t(`shop.steps.${n}`)}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {products.map((p) => <li key={p._id}><ProductRow product={p} onOpen={() => onOpen(p._id)} /></li>)}
            </ul>
          )}
        </Panel>
        <div className="flex flex-col gap-4 sm:gap-6">
          <Panel title={t('shop.payout.title')}>
            <PayoutAccountForm account={shop.account} onSaved={refresh} />
          </Panel>
          <Panel title={t('shop.sales')}>
            {earnings.length === 0 ? <Empty>{t('shop.noSale')}</Empty> : (
              <ul className="divide-y divide-white/10">{earnings.map((e) => <Sale key={e._id} earning={e} />)}</ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function ProductRow({ product, onOpen }: { product: ArtistProduct; onOpen: () => void }) {
  const { t } = useTranslation();
  const amount = useAmount();
  const onSale = product.status === 'live' || product.status === 'sold_out';
  const count = product.variants.reduce((sum, v) => sum + (onSale ? v.available : v.declared), 0);
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-4 rounded-2xl bg-white/5 p-3 text-left hover:bg-white/10">
      <Cover url={product.photos[0]?.url ?? null} className="size-16" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="truncate text-white">{product.name}</b>
        <span className="text-sm text-[#C4C4C4]">{amount(product.priceFcfa)} · {t(onSale ? 'shop.inStock' : 'shop.declared', { count })}</span>
      </span>
      <StatusPill status={product.status} />
    </button>
  );
}

function Sale({ earning }: { earning: Earning }) {
  const { t, i18n } = useTranslation();
  const amount = useAmount();
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="text-white">
        {earning.qty} × {earning.name} ({earning.variantLabel})
        <span className="block text-xs text-[#C4C4C4]">{new Date(earning.createdAt).toLocaleDateString(i18n.language, { dateStyle: 'medium' })} · {t(`shop.earning.${earning.status}`)}</span>
      </span>
      <b className={`whitespace-nowrap tabular-nums ${earning.status === 'cancelled' ? 'text-[#8F8F8F] line-through' : 'text-white'}`}>{amount(earning.amountFcfa)}</b>
    </li>
  );
}

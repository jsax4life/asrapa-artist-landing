import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ChevronLeft, X } from 'lucide-react';
import { btnOutlineSmall } from '@/components/site/styles';
import { panel } from '@/components/dashboard-components/ListenStatsParts';
import { CoverPicker } from '@/components/podcasts/Cover';
import { ActionForm, Note, useAmount } from '@/components/prepaid/shared';
import { errorText } from '@/lib/podcasts';
import { addPhoto, canEdit, MAX_PHOTOS, removePhoto, removeProduct, shareOf, submitProduct, type ArtistProduct } from '@/lib/shop';
import { StatusPill } from './ShopStudio';

interface Props {
  product: ArtistProduct;
  commissionRate: number;
  refresh: () => Promise<unknown>;
  onBack: () => void;
  onEdit: () => void;
}

/** Un produit : ses photos, son état, et l'envoi à l'équipe AsraPa. */
export default function ProductDetails({ product, commissionRate, refresh, onBack, onEdit }: Props) {
  const { t } = useTranslation();
  const amount = useAmount();
  const [busy, setBusy] = useState(false);
  const editable = canEdit(product);
  const onSale = product.status === 'live' || product.status === 'sold_out';

  const change = async (action: () => Promise<unknown>, after: () => unknown = refresh) => {
    setBusy(true);
    try {
      await action();
      await after();
    } catch (e) {
      toast.error(errorText(e, { busy: t('podcasts.busy'), other: t('podcasts.failed') }));
    } finally {
      setBusy(false);
    }
  };
  const remove = () => {
    if (window.confirm(t('shop.product.removeConfirm', { name: product.name }))) {
      void change(() => removeProduct(product._id), async () => {
        await refresh();
        onBack();
      });
    }
  };

  return (
    <section className={`${panel} flex max-w-[860px] flex-col gap-5`}>
      <button type="button" onClick={onBack} className="flex items-center gap-1 self-start text-sm text-[#E0E0E0] hover:text-white"><ChevronLeft className="size-4" aria-hidden />{t('shop.title')}</button>
      <div className="flex flex-col gap-2">
        <StatusPill status={product.status} />
        <h3 className="font-display text-2xl font-extrabold text-white">{product.name}</h3>
        <p className="text-[#E0E0E0]">{amount(product.priceFcfa)} · {t('shop.youGet', { amount: amount(shareOf(product.priceFcfa, commissionRate)) })}</p>
      </div>
      {product.rejectionReason && <Note>{t('shop.product.refused', { reason: product.rejectionReason })}</Note>}
      {!editable && <Note>{t(`shop.next.${product.status}`)}</Note>}

      <div className="flex flex-col items-start gap-3">
        <h4 className="font-bold text-white">{t('shop.product.photos')}</h4>
        <div className="flex flex-wrap gap-3">
          {product.photos.map((photo, i) => (
            <div key={photo.name} className="relative">
              <img src={photo.url} alt={t('shop.product.photoAlt', { n: i + 1, name: product.name })} className="size-32 rounded-2xl bg-black object-cover" />
              {editable && (
                <button type="button" disabled={busy} aria-label={t('shop.product.photoRemove')} onClick={() => void change(() => removePhoto(product._id, photo.name))} className="absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full bg-black/80 text-white hover:bg-primary-strong">
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
          ))}
          {product.photos.length === 0 && <p className="text-sm text-[#C4C4C4]">{t('shop.product.noPhoto')}</p>}
        </div>
        {editable && (
          <>
            {product.photos.length < MAX_PHOTOS && (
              <CoverPicker
                label={t(busy ? 'prepaid.sending' : 'shop.product.photoAdd')}
                disabled={busy}
                name={t('shop.product.photoAdd')}
                onPick={(file) => void change(() => addPhoto(product._id, file))}
                onProblem={(key) => toast.error(t(`podcasts.cover.${key}`))}
              />
            )}
            <p className="text-sm text-[#C4C4C4]">{t('shop.product.photosHelp')}</p>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <h4 className="font-bold text-white">{t(onSale ? 'shop.product.left' : 'shop.form.quantities')}</h4>
        <ul className="flex flex-wrap gap-2.5">
          {product.variants.map((v) => <li key={v._id} className="rounded-xl bg-white/5 px-3.5 py-2 text-white">{v.label} : <b>{onSale ? v.available : v.declared}</b></li>)}
        </ul>
      </div>
      {product.description && <p className="whitespace-pre-line leading-relaxed text-[#E0E0E0]">{product.description}</p>}

      {editable && (
        <ActionForm
          label={t('shop.product.submit')}
          onSubmit={async () => {
            if (product.photos.length === 0) throw new Error(t('shop.product.photoRequired'));
            await submitProduct(product);
            toast.success(t('shop.product.submitted'));
            await refresh();
          }}
        >
          {['rights', 'contract'].map((key) => (
            <label key={key} className="flex items-start gap-3 text-sm leading-relaxed text-[#E0E0E0]">
              <input required type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#FF0000]" />
              {t(`shop.product.${key}`, { percent: Math.round((1 - commissionRate) * 100) })}
            </label>
          ))}
        </ActionForm>
      )}
      {(editable || product.status === 'in_review') && (
        <div className="flex flex-wrap gap-2.5">
          {editable && <button type="button" disabled={busy} onClick={onEdit} className={btnOutlineSmall}>{t('shop.edit')}</button>}
          <button type="button" disabled={busy} onClick={remove} className={btnOutlineSmall}>{t('shop.product.remove')}</button>
        </div>
      )}
    </section>
  );
}

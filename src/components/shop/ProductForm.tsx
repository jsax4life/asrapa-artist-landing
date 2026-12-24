import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { btnOutlineSmall } from '@/components/site/styles';
import { panel } from '@/components/dashboard-components/ListenStatsParts';
import { Field, inputClass } from '@/components/radio/shared';
import { ActionForm, Choices, Note, TextField, useAmount } from '@/components/prepaid/shared';
import { CATEGORIES, hasSizes, MIN_PRICE, saveProduct, shareOf, SIZES, type ArtistProduct } from '@/lib/shop';

interface Props {
  product?: ArtistProduct;
  commissionRate: number;
  onCancel: () => void;
  onSaved: (id: string) => Promise<unknown>;
}

/** Créer un produit ou modifier un brouillon. Les photos s'ajoutent ensuite, sur sa page. */
export default function ProductForm({ product, commissionRate, onCancel, onSaved }: Props) {
  const { t } = useTranslation();
  const amount = useAmount();
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? CATEGORIES[0]);
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.priceFcfa) : '');
  const [quantities, setQuantities] = useState<Record<string, string>>(Object.fromEntries(product?.variants.map((v) => [v.label, String(v.declared)]) ?? []));
  const labels = hasSizes(category) ? SIZES : [t('shop.form.single')];
  const priceFcfa = Number(price);

  const submit = async () => {
    if (priceFcfa < MIN_PRICE) throw new Error(t('shop.form.minPrice', { amount: amount(MIN_PRICE) }));
    const variants = labels.map((label) => ({ label, declared: Number(quantities[label]) || 0 })).filter((v) => v.declared > 0);
    if (variants.length === 0) throw new Error(t('shop.form.noQuantity'));
    const saved = await saveProduct({ name: name.trim(), category, description: description.trim(), priceFcfa, variants }, product?._id);
    toast.success(t('shop.form.saved'));
    await onSaved(saved._id);
  };

  return (
    <section className={`${panel} flex max-w-[760px] flex-col gap-5`}>
      <h3 className="text-lg font-bold text-white">{t(product ? 'shop.edit' : 'shop.new')}</h3>
      <ActionForm label={t('shop.form.save')} onSubmit={submit}>
        <TextField label={t('shop.form.name')} minLength={2} maxLength={60} value={name} onValue={setName} />
        <Choices label={t('shop.form.category')} values={CATEGORIES.map((id) => ({ id, name: t(`shop.categories.${id}`) }))} selected={category} onSelect={setCategory} />
        <Field label={t('shop.form.description')}>
          <textarea rows={3} maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </Field>
        <TextField label={t('shop.form.price')} digits={7} value={price} onValue={setPrice} />
        {priceFcfa >= MIN_PRICE && <Note>{t('shop.youGet', { amount: amount(shareOf(priceFcfa, commissionRate)) })}</Note>}
        <fieldset className="w-full">
          <legend className="mb-2 text-[0.9375rem] font-medium text-white">{t('shop.form.quantities')}</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(76px,1fr))] gap-3">
            {labels.map((label) => (
              <TextField key={label} label={label} digits={4} required={false} value={quantities[label] ?? ''} onValue={(v) => setQuantities({ ...quantities, [label]: v })} />
            ))}
          </div>
        </fieldset>
      </ActionForm>
      <button type="button" onClick={onCancel} className={`${btnOutlineSmall} self-start`}>{t('podcasts.cancel')}</button>
    </section>
  );
}

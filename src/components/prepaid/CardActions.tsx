import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  askMobileMoney, cleanCode, newRequestId, payPlan, readTopup, redeemGift, redeemScratch, savePin,
  type CardOptions, type PrepaidCard, type Topup,
} from '@/lib/prepaid';
import { ActionForm, Choices, Note, TextField, useAmount } from './shared';

type Done = () => Promise<unknown>;
type Way = 'scratch' | 'gift' | 'mobile';
const OPERATORS: Record<string, string> = { airtel: 'Airtel Money', moov: 'Moov Money' };

export function TopUp({ options, onDone }: { options: CardOptions['topup']; onDone: Done }) {
  const { t } = useTranslation();
  const amount = useAmount();
  const ways: Way[] = [...(options.scratch ? ['scratch' as const] : []), ...(options.giftCode ? ['gift' as const] : []), ...(options.mobileMoney ? ['mobile' as const] : [])];
  const [way, setWay] = useState(ways[0]);
  const [code, setCode] = useState('');
  if (!way) return <Note>{t('prepaid.topup.closed')}</Note>;

  const added = async (value: number) => {
    toast.success(t('prepaid.topup.added', { amount: amount(value) }));
    await onDone();
  };
  const submitCode = async () => {
    const clean = cleanCode(code);
    if (!clean) throw new Error(t('prepaid.topup.badCode'));
    await added(await (way === 'scratch' ? redeemScratch : redeemGift)(clean));
  };

  return (
    <div className="flex flex-col gap-5">
      <Choices label={t('prepaid.actions.topup')} values={ways.map((id) => ({ id, name: t(`prepaid.topup.ways.${id}`) }))} selected={way} onSelect={(id) => { setWay(id); setCode(''); }} />
      {way === 'mobile' && options.mobileMoney ? (
        <MobileMoney rules={options.mobileMoney} onAdded={added} />
      ) : (
        <>
          <p className="max-w-xl text-sm leading-relaxed text-[#C4C4C4]">{t(`prepaid.topup.help.${way}`)}</p>
          <ActionForm key={way} label={t('prepaid.actions.topup')} onSubmit={submitCode}>
            <TextField label={t(`prepaid.topup.ways.${way}`)} placeholder="XXXX-XXXX-XXXX-XXXX" maxLength={24} value={code} onValue={setCode} />
          </ActionForm>
        </>
      )}
    </div>
  );
}

function MobileMoney({ rules, onAdded }: { rules: NonNullable<CardOptions['topup']['mobileMoney']>; onAdded: (amount: number) => Promise<void> }) {
  const { t } = useTranslation();
  const amount = useAmount();
  const [operator, setOperator] = useState(rules.operators[0]);
  const [phone, setPhone] = useState('');
  const [value, setValue] = useState('');
  const [requestId, setRequestId] = useState(newRequestId);
  const [pending, setPending] = useState<Topup | null>(null);
  // Une autre demande porte un autre identifiant.
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setRequestId(newRequestId()); };

  const follow = async (topup: Topup) => {
    if (topup.status === 'succeeded') return onAdded(topup.amount);
    if (topup.status === 'pending') return setPending(topup);
    setPending(null);
    setRequestId(newRequestId());
    throw new Error(t('prepaid.topup.failed'));
  };

  if (pending) {
    return (
      <ActionForm key="attente" label={t('prepaid.topup.check')} onSubmit={async () => follow(await readTopup(pending.id))}>
        <Note>{t('prepaid.topup.confirmOnPhone')}</Note>
      </ActionForm>
    );
  }
  return (
    <ActionForm key="demande" label={t('prepaid.actions.topup')} onSubmit={async () => follow(await askMobileMoney({ operator, phone, amount: Number(value) }, requestId))}>
      <Choices label={t('prepaid.topup.operator')} values={rules.operators.map((id) => ({ id, name: OPERATORS[id] ?? id }))} selected={operator} onSelect={change(setOperator)} />
      <TextField label={t('prepaid.ask.phone')} digits={8} value={phone} onValue={change(setPhone)} />
      <TextField label={t('prepaid.topup.amount', { min: amount(rules.min), max: amount(rules.max) })} digits={7} value={value} onValue={change(setValue)} />
    </ActionForm>
  );
}

export function Pay({ card, options, onDone }: { card: PrepaidCard; options: CardOptions; onDone: Done }) {
  const { t } = useTranslation();
  const amount = useAmount();
  const [chosen, setChosen] = useState(options.plans[0]?.plan ?? '');
  const [pin, setPin] = useState('');
  const [requestId, setRequestId] = useState(newRequestId);
  const plan = options.plans.find((p) => p.plan === chosen);
  if (!plan) return null;
  const missing = plan.price - card.balance;

  return (
    <div className="flex max-w-md flex-col gap-4">
      <Choices
        label={t('prepaid.actions.pay')}
        values={options.plans.map((p) => ({ id: p.plan, name: t(`prepaid.plans.${p.plan}`, { defaultValue: p.label }), detail: amount(p.price) }))}
        selected={chosen}
        onSelect={(id) => { setChosen(id); setRequestId(newRequestId()); }}
      />
      {missing > 0 ? (
        <Note>{t('prepaid.pay.missing', { amount: amount(missing) })}</Note>
      ) : (
        <ActionForm
          label={t('prepaid.pay.button', { amount: amount(plan.price) })}
          onSubmit={async () => {
            await payPlan(plan, pin, requestId);
            toast.success(t('prepaid.pay.done'));
            await onDone();
          }}
        >
          <Note>{t('prepaid.pay.note')}</Note>
          {(card.pinSet || options.pinRequired) && <TextField label={t('prepaid.pin.label')} type="password" digits={4} value={pin} onValue={setPin} />}
        </ActionForm>
      )}
    </div>
  );
}

export function Pin({ change, onDone }: { change: boolean; onDone: Done }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  return (
    <ActionForm
      label={t('prepaid.pin.save')}
      onSubmit={async () => {
        await savePin(next, change ? current : undefined);
        toast.success(t('prepaid.pin.saved'));
        await onDone();
      }}
    >
      <p className="text-sm leading-relaxed text-[#C4C4C4]">{t('prepaid.pin.help')}</p>
      {change && <TextField label={t('prepaid.pin.current')} type="password" digits={4} value={current} onValue={setCurrent} />}
      <TextField label={t('prepaid.pin.new')} type="password" digits={4} value={next} onValue={setNext} />
    </ActionForm>
  );
}

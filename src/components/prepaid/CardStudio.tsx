import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { btnOutlineSmall, btnRedSmall } from '@/components/site/styles';
import { panel } from '@/components/dashboard-components/ListenStatsParts';
import { useCardAccount } from '@/hooks/use-prepaid-card';
import { askCard, cancelCardRequest, type CardAccount, type CardOperation, type CardRequest, type PrepaidCard } from '@/lib/prepaid';
import { Pay, Pin, TopUp } from './CardActions';
import { ActionForm, CardFace, Note, TextField, useAmount } from './shared';

type Action = 'topup' | 'pay' | 'pin';

/** La carte de l'artiste : la demander, suivre la demande, puis recharger et payer ses forfaits. */
export default function CardStudio() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const { data, isError, refetch } = useCardAccount();
  const refresh = () => client.invalidateQueries({ queryKey: ['prepaid-card'] });

  if (!data) {
    const state = data === null ? 'soon' : isError ? 'error' : 'loading';
    return (
      <section className={`${panel} flex flex-col items-start gap-3`} role="status">
        <p className="text-white">{t(`prepaid.${state}`)}</p>
        {state === 'error' && <button type="button" onClick={() => void refetch()} className={btnOutlineSmall}>{t('podcasts.error.retry')}</button>}
      </section>
    );
  }
  if (data.card) return <MyCard account={data} card={data.card} refresh={refresh} />;
  if (data.request && ['submitted', 'under_review'].includes(data.request.status)) return <Waiting request={data.request} refresh={refresh} />;
  return <Ask request={data.request} refresh={refresh} />;
}

function MyCard({ account, card, refresh }: { account: CardAccount; card: PrepaidCard; refresh: () => Promise<unknown> }) {
  const { t } = useTranslation();
  const [action, setAction] = useState<Action | null>(null);
  const done = async () => {
    await refresh();
    setAction(null);
  };
  const button = (name: Action, label: string) => (
    <button type="button" aria-pressed={action === name} onClick={() => setAction(action === name ? null : name)} className={name === 'topup' ? btnRedSmall : `${btnOutlineSmall} ${action === name ? 'border-white' : ''}`}>
      {label}
    </button>
  );
  return (
    <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
      <section className={`${panel} flex flex-col gap-5`}>
        <CardFace name={card.nameOnCard} card={card} />
        {card.status === 'active' ? (
          <>
            <div className="flex flex-wrap gap-2.5">
              {button('topup', t('prepaid.actions.topup'))}
              {button('pay', t('prepaid.actions.pay'))}
              {button('pin', t(card.pinSet ? 'prepaid.pin.change' : 'prepaid.pin.create'))}
            </div>
            {action === 'topup' && <TopUp options={account.options.topup} onDone={done} />}
            {action === 'pay' && <Pay card={card} options={account.options} onDone={done} />}
            {action === 'pin' && <Pin change={card.pinSet} onDone={done} />}
            <Note>{t('prepaid.onlyAsraPa')}</Note>
          </>
        ) : (
          <Note>{t('prepaid.blocked')}</Note>
        )}
      </section>
      <section className={`${panel} flex flex-col gap-2`}>
        <h3 className="text-lg font-bold text-white">{t('prepaid.history.title')}</h3>
        {account.history.length === 0 && <p className="text-sm text-[#C4C4C4]">{t('prepaid.history.empty')}</p>}
        <ul className="divide-y divide-white/10">
          {account.history.map((operation) => <Operation key={`${operation.txnId}-${operation.direction}`} operation={operation} />)}
        </ul>
      </section>
    </div>
  );
}

function Operation({ operation: { type, direction, amount: value, at } }: { operation: CardOperation }) {
  const { t, i18n } = useTranslation();
  const amount = useAmount();
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="text-white">
        {t(`prepaid.history.types.${type}`, { defaultValue: t('prepaid.history.types.reversal') })}
        <span className="block text-xs text-[#C4C4C4]">{new Date(at).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })}</span>
      </span>
      <b className={`whitespace-nowrap tabular-nums ${direction === 'credit' ? 'text-[#8FD6AE]' : 'text-white'}`}>{direction === 'credit' ? '+' : '−'} {amount(value)}</b>
    </li>
  );
}

function Waiting({ request, refresh }: { request: CardRequest; refresh: () => Promise<unknown> }) {
  const { t } = useTranslation();
  return (
    <section className={`${panel} flex flex-col items-start gap-4`}>
      <CardFace name={request.nameOnCard} />
      <p className="max-w-xl text-sm leading-relaxed text-[#E0E0E0]">{t('prepaid.waiting.text')}</p>
      <p className="text-sm text-[#C4C4C4]">{t('prepaid.waiting.reference', { reference: request.reference })}</p>
      {request.status === 'submitted' && (
        <button type="button" onClick={() => void cancelCardRequest().catch(() => undefined).then(refresh)} className={btnOutlineSmall}>{t('prepaid.waiting.cancel')}</button>
      )}
    </section>
  );
}

function Ask({ request, refresh }: { request: CardRequest | null; refresh: () => Promise<unknown> }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const refused = request?.status === 'rejected';
  const reason = request?.rejectionReason && request.rejectionReason !== 'other' ? t(`prepaid.ask.reasons.${request.rejectionReason}`) : null;
  return (
    <section className={`${panel} flex flex-col gap-5`}>
      {refused && <Note>{[t('prepaid.ask.refused'), reason, request.rejectionNote].filter(Boolean).join('\n')}</Note>}
      <p className="max-w-xl leading-relaxed text-[#E0E0E0]">{t('prepaid.ask.intro')}</p>
      <ActionForm
        label={t('prepaid.ask.button')}
        onSubmit={async () => {
          if (phone.length !== 8) throw new Error(t('prepaid.ask.badPhone'));
          await askCard({ nameOnCard: name.trim(), phone, city: city.trim() });
          await refresh();
        }}
      >
        <TextField label={t('prepaid.ask.name')} minLength={2} maxLength={26} value={name} onValue={setName} />
        <TextField label={t('prepaid.ask.phone')} digits={8} value={phone} onValue={setPhone} />
        <TextField label={t('prepaid.ask.city')} maxLength={60} value={city} onValue={setCity} />
        <label className="flex items-start gap-3 text-sm leading-relaxed text-[#E0E0E0]">
          <input required type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#FF0000]" />
          {t('prepaid.ask.accept')}
        </label>
      </ActionForm>
      <p className="text-sm text-[#C4C4C4]">{t('prepaid.ask.free')}</p>
    </section>
  );
}

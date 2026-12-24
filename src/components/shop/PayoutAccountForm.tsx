import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { btnOutlineSmall } from '@/components/site/styles';
import { ActionForm, Choices, Note, TextField } from '@/components/prepaid/shared';
import { OPERATORS, savePayoutAccount, type PayoutAccount } from '@/lib/shop';

/** Le numéro où l'artiste reçoit son argent. Le serveur ne rend que les 4 derniers chiffres. */
export default function PayoutAccountForm({ account, onSaved }: { account: PayoutAccount | null; onSaved: () => Promise<unknown> }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [operator, setOperator] = useState<string>(OPERATORS[0].id);
  const [phone, setPhone] = useState('');
  const [holder, setHolder] = useState('');

  if (account && !editing) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-white">
          <b>{OPERATORS.find((o) => o.id === account.operator)?.name} •••• {account.msisdnLast4}</b>
          <span className="block text-sm text-[#C4C4C4]">{account.holderName}</span>
        </p>
        <Note>{t(`shop.payout.${account.status}`)}</Note>
        <button type="button" onClick={() => setEditing(true)} className={btnOutlineSmall}>{t('shop.payout.change')}</button>
      </div>
    );
  }
  return (
    <ActionForm
      label={t('shop.payout.save')}
      onSubmit={async () => {
        if (!/^[69]\d{7}$/.test(phone)) throw new Error(t('shop.payout.badPhone'));
        await savePayoutAccount({ operator, msisdn: `+235${phone}`, holderName: holder.trim() });
        toast.success(t('shop.payout.saved'));
        await onSaved();
        setEditing(false);
      }}
    >
      <Choices label={t('shop.payout.operator')} values={OPERATORS} selected={operator} onSelect={setOperator} />
      <TextField label={t('shop.payout.phone')} digits={8} value={phone} onValue={setPhone} />
      <TextField label={t('shop.payout.holder')} minLength={3} maxLength={80} value={holder} onValue={setHolder} />
      <Note>{t('shop.payout.help')}</Note>
    </ActionForm>
  );
}

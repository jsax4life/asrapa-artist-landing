/** Carte AsraPa prépayée de l'artiste (/artist/card). Le serveur dit ce qui est ouvert ; les prix viennent de lui. */
import type { AxiosRequestConfig } from 'axios';
import { apiClient, ApiError } from './api';

export interface PrepaidCard {
  maskedNumber: string;
  nameOnCard: string;
  balance: number;
  status: 'active' | 'blocked' | 'closed';
  pinSet: boolean;
}

export interface CardRequest {
  reference: string;
  nameOnCard: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled';
  rejectionReason?: string;
  rejectionNote?: string;
}

export interface CardPlan {
  productType: string;
  plan: string;
  label: string;
  price: number;
}

export interface CardOptions {
  pinRequired: boolean;
  plans: CardPlan[];
  topup: { scratch: boolean; giftCode: boolean; mobileMoney: { min: number; max: number; operators: string[] } | null };
}

export interface CardOperation {
  txnId: string;
  type: string;
  direction: 'credit' | 'debit';
  amount: number;
  at: string;
}

export interface Topup {
  id: string;
  amount: number;
  status: 'pending' | 'succeeded' | 'failed' | 'expired';
}

export interface CardAccount {
  card: PrepaidCard | null;
  request: CardRequest | null;
  options: CardOptions;
  history: CardOperation[];
}

const URL = '/artist/card';
const call = async <T>(config: AxiosRequestConfig): Promise<T> => (await apiClient.request({ ...config, url: `${URL}${config.url}` })).data?.data;
const post = <T>(url: string, data: object, requestId?: string) =>
  call<T>({ method: 'POST', url, data, ...(requestId && { headers: { 'Idempotency-Key': requestId } }) });

/** Null tant que la carte n'est pas ouverte sur le serveur (404). */
export async function fetchCardAccount(): Promise<CardAccount | null> {
  try {
    const [{ options }, mine] = await Promise.all([
      call<{ options: CardOptions }>({ url: '/options' }),
      call<{ card: PrepaidCard | null; request: CardRequest | null }>({ url: '' }),
    ]);
    const history = mine.card ? (await call<{ items: CardOperation[] }>({ url: '/history' })).items : [];
    return { ...mine, options, history };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Un identifiant par opération, renvoyé tel quel si l'envoi est répété : elle n'est débitée qu'une fois. */
export const newRequestId = () => crypto.randomUUID();
/** Seuls les lettres et les chiffres comptent. Null si le code n'a pas 16 caractères. */
export const cleanCode = (code: string) => {
  const clean = code.replace(/[^a-z0-9]/gi, '').toUpperCase();
  return clean.length === 16 ? clean : null;
};

export const askCard = (data: { nameOnCard: string; phone: string; city: string }) => post('/requests', { ...data, acceptTerms: true });
export const cancelCardRequest = () => call({ method: 'DELETE', url: '/requests/current' });
export const savePin = (pin: string, currentPin?: string) => post('/pin', { pin, ...(currentPin && { currentPin }) });
export const redeemScratch = (code: string) => post<{ topup: Topup }>('/topups/scratch', { code }).then((d) => d.topup.amount);
export const redeemGift = (code: string) => post<{ gift: { amount: number } }>('/gifts/redeem', { code }).then((d) => d.gift.amount);
export const askMobileMoney = (data: { operator: string; phone: string; amount: number }, requestId: string) =>
  post<{ topup: Topup }>('/topups/mobile-money', data, requestId).then((d) => d.topup);
export const readTopup = (id: string) => call<{ topup: Topup }>({ url: `/topups/${id}` }).then((d) => d.topup);
export const payPlan = (plan: CardPlan, pin: string, requestId: string) =>
  post('/payments', { productType: plan.productType, plan: plan.plan, ...(pin && { pin }) }, requestId);
